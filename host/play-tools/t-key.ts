/**
 * PP01.09 §4.1 — the T key belongs to the item in your hands, and to nothing else.
 *
 * This is the one place that decides which surface T opens. The renderer, the input layer and the App key handler
 * all ask this module, so the table in the roadmap has a single implementation and a unit test can prove that one
 * press has exactly one owner.
 */
export const HAND_OF_GOD_ID = "hand-of-god";

/** The item that owns T, or "none" when the key keeps its old meaning (the built-in time-of-day command). */
export type TKeyOwner = "hand-of-god" | "tool-menu" | "none";

/** What a surface is called in this rule: the Hand of God wheel, the plugin's tool menu, or nothing. */
export type TKeySurface = "wheel" | "menu" | null;

export interface TKeyHolder {
  /** The equipped item's id. */
  readonly id: string;
  /** True when the item's content declares the tool menu. */
  readonly declaresToolMenu?: boolean;
}

/** The owner of T for one equipped item. A null item is the empty hand, which owns nothing new. */
export function tKeyOwnerOf(holder: TKeyHolder | null | undefined): TKeyOwner {
  if (!holder) return "none";
  // The Hand of God keeps its wheel even if a future declaration also asked for the tool menu.
  if (holder.id === HAND_OF_GOD_ID) return "hand-of-god";
  return holder.declaresToolMenu === true ? "tool-menu" : "none";
}

/** The one surface an owner opens; "none" opens nothing new. */
export function tKeySurfaceOf(owner: TKeyOwner): TKeySurface {
  if (owner === "hand-of-god") return "wheel";
  if (owner === "tool-menu") return "menu";
  return null;
}
