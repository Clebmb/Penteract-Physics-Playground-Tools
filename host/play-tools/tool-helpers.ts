/**
 * PP02.02 — the shared tool helpers every Tool Gun mode uses.
 *
 * One small state machine per Play session, with a host adapter for the engine so the rules are testable without a
 * browser:
 *
 * - **Aim** — one ray, the tool's declared `targets` filter and its `reach` limit. A miss is a plain sentence.
 * - **Link** — two clicks: the first click marks the first object and says so, the second links the pair and clears
 *   the mark. A second object that is the first one is refused; Escape or a right click cancels the mark.
 * - **Place** — an aim click places the tool's `helper` at the hit point, so the ghost is already on screen.
 * - **Cleanup** — a tool switch or the end of Play drops the pending first object and the marker.
 * - **Containment** — a host failure is one warning per tool and action, and the tool keeps running.
 */
import type { Vec3 } from "../octree";

/** What a tool may aim at; the same four names the tool content declares in `targets`. */
export const TOOL_HELPER_TARGETS = ["props", "npcs", "players", "world"] as const;
export type ToolHelperTarget = (typeof TOOL_HELPER_TARGETS)[number];

/** The reach a tool gets when its ghost declares none. */
export const TOOL_DEFAULT_REACH = 10;

/** One object under the crosshair, as the host measured it. */
export interface ToolPick {
  readonly id: string;
  readonly target: ToolHelperTarget;
  readonly point: Vec3;
  readonly normal: Vec3;
  /** Metres from the aim origin. */
  readonly distance: number;
}

/** The tool's own declaration, taken from its `tools/*.json` block. */
export interface ToolSpec {
  readonly id: string;
  readonly name: string;
  readonly targets: readonly ToolHelperTarget[];
  /** The entity class the tool places, or null when it creates nothing. */
  readonly helper: string | null;
  readonly reach: number;
}

/** A forward ray: the camera eye and its direction. The direction need not be normalised. */
export interface ToolAimRay {
  readonly origin: Vec3;
  readonly direction: Vec3;
}

/** What the helpers need from the engine. A fake of this is enough for the unit tests. */
export interface ToolHelperHost {
  /** The nearest object along the ray, or null. The host does not apply the reach or the target filter. */
  raycast(origin: Vec3, direction: Vec3): ToolPick | null;
  /** Join two picks, or a pick and the world when `b` is null. Returns the joint id, or null when refused. */
  link(a: ToolPick, b: ToolPick, kind: string, length: number): string | null;
  /** Create the tool's helper class at the point. */
  spawn(helper: string, point: Vec3, normal: Vec3): boolean;
  /** Show the first-object marker, or clear it with null. */
  mark(pick: ToolPick | null): void;
}

export type ToolStatus = "aim" | "first" | "linked" | "placed" | "refused" | "cancelled";

/** One helper result: the status, one sentence for the player, and the objects it touched. */
export interface ToolResult {
  readonly ok: boolean;
  readonly status: ToolStatus;
  readonly message: string;
  readonly hit: ToolPick | null;
  /** The first object of a pending link, or null. */
  readonly first: ToolPick | null;
  readonly joint: string | null;
}

const round = (n: number): string => (Math.round(n * 10) / 10).toString();
const short = (id: string): string => (id.length > 24 ? `${id.slice(0, 21)}…` : id);
const lengthOf = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const TARGET_NAMES: Record<ToolHelperTarget, { one: string; many: string }> = {
  props: { one: "a prop", many: "props" },
  npcs: { one: "an NPC", many: "NPCs" },
  players: { one: "a player", many: "players" },
  world: { one: "the world", many: "the world" },
};

/** `["props", "world"]` → `a prop or the world`. */
export function toolTargetText(targets: readonly ToolHelperTarget[]): string {
  const names = TOOL_HELPER_TARGETS.filter((target) => targets.includes(target)).map((target) => TARGET_NAMES[target].one);
  if (names.length === 0) return "a prop";
  if (names.length === 1) return names[0]!;
  return `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;
}

function targetName(target: ToolHelperTarget): string {
  return TARGET_NAMES[target].one;
}

function message(tool: ToolSpec, text: string): string {
  return `${tool.name || tool.id}: ${text}`;
}

/**
 * One Play session's tool helpers. `begin` is called with the active tool before each action, so a switch is
 * detected and the previous tool's pending first object is dropped.
 */
export class ToolHelpers {
  private spec: ToolSpec | null = null;
  private first: ToolPick | null = null;
  /** One warning per tool and action; a repeated failure stays quiet. */
  private readonly warned = new Set<string>();

  constructor(
    private readonly host: ToolHelperHost,
    private readonly warn: (message: string) => void = () => {},
  ) {}

  /** Make one tool current. A different tool drops the previous pending link and its marker. */
  begin(spec: ToolSpec): void {
    const previous = this.spec?.id ?? null;
    this.spec = spec;
    // The first begin has nothing to drop; a switch does, and so does a re-begin of the same tool after dispose.
    if (previous !== null && previous !== spec.id) this.clearPending();
    if (previous !== spec.id) this.warned.clear();
  }

  /** The current tool, or null before the first `begin`. */
  active(): ToolSpec | null {
    return this.spec;
  }

  /** The marked first object of a pending link, or null. */
  pending(): ToolPick | null {
    return this.first;
  }

  /** What is under the crosshair now, with the tool's filter and reach applied. */
  aim(ray: ToolAimRay): ToolResult {
    const spec = this.spec;
    if (!spec) return this.result(false, "refused", "No tool is selected.", null);
    const checked = this.pick(spec, ray);
    if (!checked.hit) return this.result(false, "refused", checked.refusal ?? message(spec, "nothing to aim at."), null);
    return this.result(true, "aim", message(spec, `aiming at ${short(checked.hit.id)}.`), checked.hit);
  }

  /**
   * Place a link: the first click marks one object, the second joins the pair. The joint kind is the caller's, so
   * six constraint tools share one two-click rule.
   */
  link(ray: ToolAimRay, kind = "weld"): ToolResult {
    const spec = this.spec;
    if (!spec) return this.result(false, "refused", "No tool is selected.", null);
    const checked = this.pick(spec, ray);
    if (!checked.hit) {
      return this.result(false, "refused", checked.refusal ?? message(spec, "nothing to link."), null, this.first);
    }
    const hit = checked.hit;
    if (!this.first) {
      this.first = hit;
      this.mark(spec, hit);
      return this.result(
        true,
        "first",
        message(spec, `${short(hit.id)} is the first object. Click a second, or press Escape or the right button to cancel.`),
        hit,
        hit,
      );
    }
    if (this.first.id === hit.id) {
      return this.result(false, "refused", message(spec, "choose a different second object."), hit, this.first);
    }
    const first = this.first;
    const length = Math.max(0.05, lengthOf(first.point, hit.point));
    let joint: string | null = null;
    try {
      joint = this.host.link(first, hit, String(kind || "weld"), length);
    } catch (error) {
      joint = null;
      this.failed(spec, "link", error);
    }
    this.first = null;
    this.mark(spec, null);
    if (!joint) {
      const why = this.warned.has(`${spec.id}:link`) ? "the link failed and the tool keeps running." : "those objects cannot be linked.";
      return this.result(false, "refused", message(spec, why), hit);
    }
    return this.result(true, "linked", message(spec, `${kind} joined ${short(first.id)} and ${short(hit.id)}.`), hit, null, joint);
  }

  /** Aim-click placement of the tool's helper class; the tool's ghost is already drawn at that point. */
  place(ray: ToolAimRay): ToolResult {
    const spec = this.spec;
    if (!spec) return this.result(false, "refused", "No tool is selected.", null);
    if (!spec.helper) return this.result(false, "refused", message(spec, "this tool places no helper."), null);
    const checked = this.pick(spec, ray);
    if (!checked.hit) {
      return this.result(false, "refused", checked.refusal ?? message(spec, "aim at a surface to place it."), null);
    }
    let placed = false;
    try {
      placed = this.host.spawn(spec.helper, checked.hit.point, checked.hit.normal);
    } catch (error) {
      placed = false;
      this.failed(spec, "place", error);
    }
    if (!placed) {
      const why = this.warned.has(`${spec.id}:place`) ? "the placement failed and the tool keeps running." : "it cannot be placed there.";
      return this.result(false, "refused", message(spec, why), checked.hit);
    }
    return this.result(true, "placed", message(spec, `placed ${short(spec.helper)}.`), checked.hit);
  }

  /** Escape or the right button: drop the pending first object. Idempotent, so a second cancel says so plainly. */
  cancel(): ToolResult {
    const spec = this.spec;
    if (!spec) return this.result(false, "cancelled", "No tool is selected.", null);
    if (!this.first) return this.result(false, "cancelled", message(spec, "nothing to cancel."), null);
    const first = this.first;
    this.clearPending();
    return this.result(true, "cancelled", message(spec, `cancelled the first object ${short(first.id)}.`), first);
  }

  /** Tool switch and end of Play: drop the pending object, the marker and the one-warning record. */
  dispose(): void {
    this.clearPending();
    this.warned.clear();
    this.spec = null;
  }

  private clearPending(): void {
    this.first = null;
    const spec = this.spec;
    if (spec) this.mark(spec, null);
  }

  private mark(spec: ToolSpec, pick: ToolPick | null): void {
    try {
      this.host.mark(pick);
    } catch (error) {
      this.failed(spec, "mark", error);
    }
  }

  private pick(spec: ToolSpec, ray: ToolAimRay): { hit: ToolPick | null; refusal: string | null } {
    const reach = Number.isFinite(spec.reach) && spec.reach > 0 ? Math.min(100, spec.reach) : TOOL_DEFAULT_REACH;
    let hit: ToolPick | null = null;
    try {
      hit = this.host.raycast(ray.origin, ray.direction);
    } catch (error) {
      this.failed(spec, "aim", error);
      return { hit: null, refusal: message(spec, "the aim failed and the tool keeps running.") };
    }
    const want = toolTargetText(spec.targets);
    if (!hit) return { hit: null, refusal: message(spec, `aim at ${want} within ${round(reach)} m.`) };
    if (!(hit.distance <= reach + 1e-6)) {
      return { hit: null, refusal: message(spec, `${short(hit.id)} is ${round(hit.distance)} m away; the reach is ${round(reach)} m.`) };
    }
    if (!spec.targets.includes(hit.target)) {
      return { hit: null, refusal: message(spec, `that is ${targetName(hit.target)}; aim at ${want}.`) };
    }
    return { hit, refusal: null };
  }

  /** Record one failure per tool and action; later failures of the same action stay quiet. */
  private failed(spec: ToolSpec, action: string, error: unknown): void {
    const key = `${spec.id}:${action}`;
    if (this.warned.has(key)) return;
    this.warned.add(key);
    const detail = error instanceof Error ? error.message : String(error);
    try {
      this.warn(`Tool “${spec.name || spec.id}” ${action} failed: ${detail}`);
    } catch {
      // A broken warning sink must not break the tool.
    }
  }

  private result(
    ok: boolean,
    status: ToolStatus,
    text: string,
    hit: ToolPick | null,
    first: ToolPick | null = this.first,
    joint: string | null = null,
  ): ToolResult {
    return { ok, status, message: text, hit, first, joint };
  }
}
