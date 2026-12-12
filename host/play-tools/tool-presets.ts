/**
 * PP01.06 — named per-tool presets.
 *
 * A preset is a named set of one tool's option values, kept in this browser. **Default** is always listed, always
 * means "the values the tool declares", and can never be saved over, renamed or deleted. Everything else is the
 * player's: save, load, rename, delete, export one tool's presets as JSON and import them again.
 *
 * The store is pure data over an injected storage adapter, so the rules are testable without a browser and the
 * editor owns the one localStorage key. Values are coerced against the tool's declarations on the way in, so a
 * stored or imported preset can never carry a value the tool would refuse.
 */
import { DEFAULT_CONVAR_MAX_LENGTH } from "../scripting/convars";

export const DEFAULT_PRESET = "Default";
export const MAX_PRESETS_PER_TOOL = 32;
export const MAX_PRESET_TOOLS = 128;
export const PRESET_NAME_MAX = 40;
export const PRESET_FILE_FORMAT = "penteract.tool-presets";

export type PresetValue = string | number | boolean;

/** The part of an option declaration a preset needs to validate a value. */
export interface PresetOptionDeclaration {
  readonly key: string;
  readonly type: "number" | "toggle" | "choice" | "text";
  readonly min?: number;
  readonly max?: number;
  readonly choices?: readonly string[];
  readonly maxLength?: number;
}

export interface ToolPreset {
  readonly name: string;
  readonly values: Readonly<Record<string, PresetValue>>;
}

export interface PresetStorage {
  load(): string | null;
  save(text: string): void;
}

export interface PresetResult {
  readonly ok: boolean;
  readonly message: string;
  /** The name as stored, when a save or rename succeeded. */
  readonly name?: string;
}

const NUMBER = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const isDefault = (name: string): boolean => name.trim().toLowerCase() === DEFAULT_PRESET.toLowerCase();

/** Trim, collapse spaces, drop control characters and cap the length; null when nothing usable is left. */
export function presetName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, PRESET_NAME_MAX);
  return name || null;
}

/** One value in the shape its declaration allows; `undefined` means the value is refused. */
export function presetValue(option: PresetOptionDeclaration, raw: unknown): PresetValue | undefined {
  if (option.type === "number")
    return NUMBER(raw) && raw >= (option.min ?? -Infinity) && raw <= (option.max ?? Infinity) ? raw : undefined;
  if (option.type === "toggle") return typeof raw === "boolean" ? raw : undefined;
  if (option.type === "choice")
    return typeof raw === "string" && (option.choices ?? []).includes(raw) ? raw : undefined;
  return typeof raw === "string" && raw.length <= (option.maxLength ?? DEFAULT_CONVAR_MAX_LENGTH) ? raw : undefined;
}

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

export class ToolPresetStore {
  /** Tool id → lower-case name → the preset as stored. Insertion order is the menu order. */
  private readonly tools = new Map<string, Map<string, ToolPreset>>();
  private readonly storage: PresetStorage | null;

  constructor(storage: PresetStorage | null = null) {
    this.storage = storage;
    this.restore();
  }

  /** Every name the menu lists for one tool, Default first. */
  names(toolId: string): string[] {
    return [DEFAULT_PRESET, ...[...(this.tools.get(String(toolId))?.values() ?? [])].map((preset) => preset.name)];
  }

  /** One preset, or null for Default (the declarations are the default) and for a missing name. */
  get(toolId: string, name: unknown): ToolPreset | null {
    const clean = presetName(name);
    if (!clean || isDefault(clean)) return null;
    return this.tools.get(String(toolId))?.get(clean.toLowerCase()) ?? null;
  }

  has(toolId: string, name: unknown): boolean {
    return this.get(toolId, name) !== null;
  }

  /** Save the current values under a name; an existing name (any case) is updated in place. */
  save(
    toolId: string,
    rawName: unknown,
    values: unknown,
    options: readonly PresetOptionDeclaration[],
  ): PresetResult {
    const id = String(toolId);
    const name = presetName(rawName);
    if (!name) return { ok: false, message: "A preset needs a name of 1–40 characters." };
    if (isDefault(name)) return { ok: false, message: `“${DEFAULT_PRESET}” is built in and cannot be edited.` };
    const input = record(values);
    if (!input) return { ok: false, message: `Preset “${name}” needs a values object.` };
    const book = this.tools.get(id);
    if (!book && this.tools.size >= MAX_PRESET_TOOLS)
      return { ok: false, message: `This browser already holds presets for ${MAX_PRESET_TOOLS} tools.` };
    if (book && !book.has(name.toLowerCase()) && book.size >= MAX_PRESETS_PER_TOOL)
      return { ok: false, message: `“${name}” was not saved: one tool can hold ${MAX_PRESETS_PER_TOOL} presets.` };

    const stored: Record<string, PresetValue> = {};
    for (const option of options) {
      if (!(option.key in input)) continue;
      const value = presetValue(option, input[option.key]);
      if (value === undefined)
        return { ok: false, message: `Preset “${name}”: “${option.key}” needs a valid ${option.type} value.` };
      stored[option.key] = value;
    }
    const target = book ?? new Map<string, ToolPreset>();
    const display = target.get(name.toLowerCase())?.name ?? name;
    target.set(name.toLowerCase(), Object.freeze({ name: display, values: Object.freeze(stored) }));
    this.tools.set(id, target);
    this.persist();
    return { ok: true, message: `Saved preset “${display}”.`, name: display };
  }

  rename(toolId: string, from: unknown, rawNext: unknown): PresetResult {
    const id = String(toolId);
    const preset = this.get(id, from);
    if (!preset) return { ok: false, message: "Pick a preset to rename; Default cannot be changed." };
    const next = presetName(rawNext);
    if (!next) return { ok: false, message: "A preset needs a name of 1–40 characters." };
    if (isDefault(next)) return { ok: false, message: `“${DEFAULT_PRESET}” is built in and cannot be used.` };
    const book = this.tools.get(id)!;
    const taken = book.get(next.toLowerCase());
    if (taken && taken.name.toLowerCase() !== preset.name.toLowerCase())
      return { ok: false, message: `There is already a preset called “${taken.name}”.` };
    // Rebuild in place, so a rename keeps the preset where it was in the menu.
    const entries = [...book.entries()];
    book.clear();
    for (const [key, item] of entries) {
      if (key === preset.name.toLowerCase()) book.set(next.toLowerCase(), Object.freeze({ name: next, values: preset.values }));
      else book.set(key, item);
    }
    this.persist();
    return { ok: true, message: `Renamed “${preset.name}” to “${next}”.`, name: next };
  }

  remove(toolId: string, name: unknown): PresetResult {
    const id = String(toolId);
    const preset = this.get(id, name);
    if (!preset) return { ok: false, message: "Pick a preset to delete; Default cannot be removed." };
    this.tools.get(id)!.delete(preset.name.toLowerCase());
    if (!this.tools.get(id)!.size) this.tools.delete(id);
    this.persist();
    return { ok: true, message: `Deleted preset “${preset.name}”.` };
  }

  /** One tool's presets as a JSON file body. Default is a rule, not data, so it is never exported. */
  export(toolId: string): string {
    const presets = [...(this.tools.get(String(toolId))?.values() ?? [])].map((preset) => ({
      name: preset.name,
      values: { ...preset.values },
    }));
    return JSON.stringify({ format: PRESET_FILE_FORMAT, version: 1, tool: String(toolId), presets }, null, 2);
  }

  /** Read a file body back; valid presets are added or replaced, invalid ones are refused with one sentence. */
  import(toolId: string, text: unknown, options: readonly PresetOptionDeclaration[]): PresetResult {
    if (typeof text !== "string" || !text.trim()) return { ok: false, message: "There is no preset JSON to import." };
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, message: "That is not valid JSON." };
    }
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(record(parsed)?.["presets"])
        ? (record(parsed)!["presets"] as unknown[])
        : null;
    if (!list) return { ok: false, message: "A preset file needs a “presets” list." };
    let added = 0;
    let firstProblem = "";
    for (const entry of list) {
      const item = record(entry);
      const result = this.save(toolId, item?.["name"], item?.["values"], options);
      if (result.ok) added += 1;
      else if (!firstProblem) firstProblem = result.message;
    }
    if (!added) return { ok: false, message: firstProblem || "That file has no presets for this tool." };
    return { ok: true, message: added === 1 ? "Imported 1 preset." : `Imported ${added} presets.` };
  }

  /** Test and diagnostics helper: how many presets one tool holds. */
  count(toolId: string): number {
    return this.tools.get(String(toolId))?.size ?? 0;
  }

  private persist(): void {
    if (!this.storage) return;
    const out: Record<string, { name: string; values: Record<string, PresetValue> }[]> = {};
    for (const [toolId, book] of this.tools)
      out[toolId] = [...book.values()].map((preset) => ({ name: preset.name, values: { ...preset.values } }));
    try {
      this.storage.save(JSON.stringify(out));
    } catch {
      // A full or unavailable storage must not break the menu.
    }
  }

  private restore(): void {
    if (!this.storage) return;
    let raw: string | null = null;
    try {
      raw = this.storage.load();
    } catch {
      return;
    }
    if (!raw) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return;
    }
    for (const [toolId, entries] of Object.entries(record(parsed) ?? {})) {
      if (this.tools.size >= MAX_PRESET_TOOLS) break;
      if (!Array.isArray(entries)) continue;
      const book = new Map<string, ToolPreset>();
      for (const entry of entries.slice(0, MAX_PRESETS_PER_TOOL)) {
        const item = record(entry);
        const name = presetName(item?.["name"]);
        if (!name || isDefault(name)) continue;
        const values = record(item?.["values"]);
        if (!values) continue;
        const stored: Record<string, PresetValue> = {};
        for (const [key, value] of Object.entries(values))
          if (typeof value === "string" || typeof value === "number" || typeof value === "boolean")
            stored[key] = value;
        book.set(name.toLowerCase(), Object.freeze({ name, values: Object.freeze(stored) }));
      }
      if (book.size) this.tools.set(toolId, book);
    }
  }
}
