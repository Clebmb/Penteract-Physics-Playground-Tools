/**
 * PP01.02 — the Play tool menu as a model, separate from the panel that draws it.
 *
 * One category is shown at a time; the selection is an index inside it. Every key the menu owns goes through
 * `menuKey`, so the panel and the browser spec cannot drift from the keyboard rules.
 */
import { PLAY_TOOLS, TOOL_CATEGORIES, type PlayTool } from "./tool-catalogue";
import { toolRowCategories, toolRowsInCategory } from "./tool-rows";

/** What the menu needs from a row; the stock catalogue and a registered tool class both satisfy it. */
export interface MenuTool {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly hint: string;
  /** The class behind the row when a script or plugin registered one; absent on a bare stock row. */
  readonly classId?: string | null;
}

/** One typed tool option as the menu draws it: the declaration plus the value the tool reads now. */
export interface MenuOption {
  readonly key: string;
  readonly label: string;
  readonly type: "number" | "toggle" | "choice" | "text";
  readonly value: string | number | boolean;
  readonly default: string | number | boolean;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly choices?: readonly string[];
  readonly maxLength?: number;
  readonly help?: string;
}

export interface ToolMenuState {
  /** Index into `TOOL_CATEGORIES`. */
  readonly category: number;
  /** Index into the shown category. */
  readonly index: number;
}

/** A freshly opened menu: first category, first tool. */
export function openToolMenu(): ToolMenuState {
  return { category: 0, index: 0 };
}

/**
 * PP01.07: the menu position of one tool class, so the menu can reopen on the tool the player last used. Null when
 * no row carries that class (a removed plugin, or a stock tool no class implements yet).
 */
export function menuStateFor(rows: readonly MenuTool[], classId: string | null | undefined): ToolMenuState | null {
  if (!classId) return null;
  const categories = menuCategories(rows);
  for (let category = 0; category < categories.length; category += 1) {
    const index = toolRowsInCategory(rows, categories[category]!).findIndex((row) => row.classId === classId);
    if (index >= 0) return { category, index };
  }
  return null;
}

/** The tabs for one row list; the stock four, plus Other when a registered tool needs it. */
export function menuCategories(rows: readonly MenuTool[] = PLAY_TOOLS): string[] {
  return toolRowCategories(rows);
}

/** The tools the menu shows now. */
export function menuTools(state: ToolMenuState, rows: readonly MenuTool[] = PLAY_TOOLS): readonly MenuTool[] {
  const category = menuCategories(rows)[state.category];
  return category ? toolRowsInCategory(rows, category) : [];
}

/** The highlighted tool, or null when a category is empty. */
export function menuSelection(state: ToolMenuState, rows: readonly MenuTool[] = PLAY_TOOLS): MenuTool | null {
  return menuTools(state, rows)[state.index] ?? null;
}

function wrap(value: number, length: number): number {
  return length ? ((value % length) + length) % length : 0;
}

/** Move the selection inside the category; it wraps at both ends. */
export function stepTool(state: ToolMenuState, step: number, rows: readonly MenuTool[] = PLAY_TOOLS): ToolMenuState {
  return { ...state, index: wrap(state.index + step, menuTools(state, rows).length) };
}

/** Select one category by index and take its first tool. */
export function selectCategory(state: ToolMenuState, category: number, rows: readonly MenuTool[] = PLAY_TOOLS): ToolMenuState {
  return { ...state, category: wrap(category, menuCategories(rows).length), index: 0 };
}

/** Change category and select its first tool. */
export function stepCategory(state: ToolMenuState, step: number, rows: readonly MenuTool[] = PLAY_TOOLS): ToolMenuState {
  return { category: wrap(state.category + step, menuCategories(rows).length), index: 0 };
}

/** The menu's own keys, or null when the key belongs to the game. */
export type MenuKey = "up" | "down" | "left" | "right" | "pick" | "close" | null;

export function menuKey(code: string): MenuKey {
  if (code === "ArrowUp" || code === "ArrowDown") return code === "ArrowUp" ? "up" : "down";
  if (code === "ArrowLeft" || code === "ArrowRight") return code === "ArrowLeft" ? "left" : "right";
  if (code === "Enter" || code === "NumpadEnter") return "pick";
  if (code === "Escape") return "close";
  return null;
}

/** Apply one key to the state; a pick or a close is returned for the caller to act on. */
export function pressMenuKey(
  state: ToolMenuState,
  code: string,
  rows: readonly MenuTool[] = PLAY_TOOLS,
): { readonly state: ToolMenuState; readonly action: MenuKey } {
  const action = menuKey(code);
  if (action === "up") return { state: stepTool(state, -1, rows), action };
  if (action === "down") return { state: stepTool(state, 1, rows), action };
  if (action === "left") return { state: stepCategory(state, -1, rows), action };
  if (action === "right") return { state: stepCategory(state, 1, rows), action };
  return { state, action };
}

/** Category display data for the panel. */
export function categoryCounts(rows: readonly MenuTool[] = PLAY_TOOLS): { name: string; count: number }[] {
  return menuCategories(rows).map((name) => ({ name, count: toolRowsInCategory(rows, name).length }));
}

export { PLAY_TOOLS, TOOL_CATEGORIES, type PlayTool };
