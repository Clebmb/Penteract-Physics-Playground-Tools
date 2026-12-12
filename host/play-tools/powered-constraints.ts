/**
 * PP03.03 — a powered constraint takes its speed from a held Play action.
 *
 * The four powered tools share one rule: while the action is held, the tool drives its joint at the set speed;
 * while it is free, the joint is left alone. Play actions are named (`ctx.input.held("hydraulic")`), never raw
 * keys, so a user's rebinding keeps working. The same rule is what the engine test drives by hand, so the number
 * a tool reports in Play is the number the engine produced.
 */

/** The four powered tools. */
export type PowerKind = "hydraulic" | "motor" | "muscle" | "winch";

/** One powered constraint. */
export interface PowerSpec {
  readonly kind: PowerKind;
  /** Metres per second for hydraulic, muscle and winch; radians per second for a motor. */
  readonly speed: number;
  /** The named Play action that drives it. */
  readonly action: string;
  /** The joint this power drives. */
  readonly joint: string;
}

/** The speed to drive at this step: the set speed while held, nothing while free. */
export function powerSpeed(spec: PowerSpec, held: boolean): number {
  const speed = Number.isFinite(spec.speed) ? spec.speed : 0;
  return held ? speed : 0;
}

/**
 * Which joint kind a powered tool drives, and whether its length changes.
 *
 * Hydraulic and Motor drive a joint's motor. Muscle and Winch have no motor to drive: Rapier's rope and spring
 * joints have no `setLength`, so they shorten by re-making the joint at the new length each step. The measured
 * error of that re-make is the tool's own number (PP03.03 evidence).
 */
export const POWER_DRIVE: Record<PowerKind, { joint: "slider" | "revolute" | "spring"; changesLength: boolean }> = {
  hydraulic: { joint: "slider", changesLength: false },
  motor: { joint: "revolute", changesLength: false },
  muscle: { joint: "spring", changesLength: true },
  winch: { joint: "spring", changesLength: true },
};

/** The action a powered tool listens to by default, as the tool's own description says. */
export function powerAction(kind: PowerKind): string {
  return kind;
}
