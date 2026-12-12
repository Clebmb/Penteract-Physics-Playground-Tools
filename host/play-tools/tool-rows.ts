/**
 * PP01.03 — the tool menu's one list: the 33 stock tools plus every tool class this Play session registered,
 * whoever registered it (a built-in script or a plugin's `tools` contribution).
 *
 * Pure data in, one list out, so the merge rules are testable without a browser:
 *
 * - A registered class whose local name is a stock tool's id (`acme:weld` → `weld`) takes that stock row over:
 *   same position and category, the class's own name and hint.
 * - Any other registered class is its own row. It keeps its declared category when that is one of the four stock
 *   ones, and otherwise lands in **Other**, a tab that exists only while such a row does.
 * - A duplicate id follows the contribution registry's conflict rule: the later load order wins the row, and both
 *   are named in `duplicates` so nothing is silently shadowed.
 * - A row with no class id or no name is dropped with one sentence in `problems`. A class with a bad ghost or
 *   option never reaches this list: the class registry refuses it first and records one sentence.
 */
import { TOOL_CATEGORIES, type PlayTool, type ToolCategory } from "./tool-catalogue";

export type ToolRowCategory = ToolCategory | "Other";

/** The menu's tab order; **Other** appears only when a row needs it. */
export const TOOL_ROW_CATEGORIES: readonly ToolRowCategory[] = [...TOOL_CATEGORIES, "Other"];

/** One tool class the session registered. `order` is the load order the conflict rule uses. */
export interface RegisteredTool {
  readonly classId: string;
  readonly name?: string;
  readonly hint?: string;
  /** One of the four stock category names; anything else lands in Other. */
  readonly category?: string;
  readonly order?: number;
  readonly provider?: string;
}

export interface ToolRow {
  /** The menu's key: a stock tool id, or the class id for a tool that mirrors no stock tool. */
  readonly id: string;
  /** The class behind the row, or null for a stock row no class implements yet. */
  readonly classId: string | null;
  readonly name: string;
  readonly category: ToolRowCategory;
  readonly hint: string;
  readonly source: "built-in" | "registered";
  readonly provider: string | null;
}

export interface ToolRowDuplicate {
  readonly id: string;
  /** The row the menu keeps. */
  readonly winner: string;
  /** Rows with the same id that the winner shadows, named so both are listed. */
  readonly shadowed: readonly string[];
}

export interface ToolRowProblem {
  readonly classId: string;
  readonly message: string;
}

export interface ToolRowSet {
  readonly rows: readonly ToolRow[];
  readonly duplicates: readonly ToolRowDuplicate[];
  readonly problems: readonly ToolRowProblem[];
}

/** `acme:weld` → `weld`; a bare id is its own local name. */
export function toolLocalName(classId: string): string {
  const text = typeof classId === "string" ? classId.trim().toLowerCase() : "";
  const index = text.lastIndexOf(":");
  return index >= 0 ? text.slice(index + 1) : text;
}

function stockCategory(value: unknown): ToolCategory | null {
  return typeof value === "string" && (TOOL_CATEGORIES as readonly string[]).includes(value)
    ? (value as ToolCategory)
    : null;
}

function label(row: ToolRow): string {
  return row.provider ? `“${row.name}” (${row.provider})` : `“${row.name}”`;
}

export function buildToolRows(
  stock: readonly PlayTool[],
  registered: readonly RegisteredTool[],
): ToolRowSet {
  const stockById = new Map(stock.map((tool) => [tool.id, tool]));
  const chosen = new Map<string, { row: ToolRow; order: number }>();
  const shadowedBy = new Map<string, string[]>();
  const problems: ToolRowProblem[] = [];

  for (const entry of registered) {
    const classId = typeof entry.classId === "string" ? entry.classId.trim() : "";
    const name = typeof entry.name === "string" ? entry.name.trim().slice(0, 80) : "";
    const local = toolLocalName(classId);
    if (!classId) {
      problems.push({ classId, message: "A tool with no class id is not in the menu." });
      continue;
    }
    if (!name) {
      problems.push({ classId, message: `Tool “${classId}” has no name, so it is not in the menu.` });
      continue;
    }
    const mirrored = stockById.get(local);
    const key = mirrored ? mirrored.id : classId;
    const order = Number.isFinite(entry.order) ? Number(entry.order) : 0;
    const row: ToolRow = {
      id: key,
      classId,
      name,
      category: stockCategory(entry.category) ?? mirrored?.category ?? "Other",
      hint: (typeof entry.hint === "string" ? entry.hint.trim().slice(0, 200) : "") || mirrored?.hint || "A script tool.",
      source: "registered",
      provider: typeof entry.provider === "string" && entry.provider.trim() ? entry.provider.trim() : null,
    };
    const found = chosen.get(key);
    if (found && found.order > order) {
      shadowedBy.set(key, [...(shadowedBy.get(key) ?? []), label(row)]);
      continue;
    }
    if (found) shadowedBy.set(key, [...(shadowedBy.get(key) ?? []), label(found.row)]);
    chosen.set(key, { row, order });
  }

  const rows: ToolRow[] = stock.map(
    (tool) =>
      chosen.get(tool.id)?.row ?? {
        id: tool.id,
        classId: null,
        name: tool.name,
        category: tool.category,
        hint: tool.hint,
        source: "built-in",
        provider: null,
      },
  );
  const extra = [...chosen.entries()]
    .filter(([key]) => !stockById.has(key))
    .map(([, entry]) => entry.row)
    .sort(
      (a, b) =>
        TOOL_ROW_CATEGORIES.indexOf(a.category) - TOOL_ROW_CATEGORIES.indexOf(b.category) ||
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id),
    );
  const duplicates: ToolRowDuplicate[] = [...shadowedBy.entries()]
    .filter(([key, shadowed]) => shadowed.length > 0 && chosen.has(key))
    .map(([id, shadowed]) => ({ id, winner: label(chosen.get(id)!.row), shadowed }));

  return { rows: [...rows, ...extra], duplicates, problems };
}

/** The tabs the menu shows for one row list: the stock four, plus Other when a row needs it. */
export function toolRowCategories(rows: readonly { category: string }[]): ToolRowCategory[] {
  const used = new Set(rows.map((row) => row.category));
  return TOOL_ROW_CATEGORIES.filter((category) => category !== "Other" || used.has("Other"));
}

/** The rows in one tab, in list order. */
export function toolRowsInCategory<T extends { category: string }>(
  rows: readonly T[],
  category: string,
): T[] {
  return rows.filter((row) => row.category === category);
}
