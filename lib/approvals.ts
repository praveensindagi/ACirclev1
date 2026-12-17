// Pure approval logic: state is derived from an append-only list of records.
export type ApprovalRecord = { id: string; userId: string; itemId: string; action: "approved" | "changes_requested" | "undone"; note: string | null; version: number; at: string };
export type ApprovalState = "pending" | "approved" | "changes_requested";

export function stateOf(records: ApprovalRecord[], version: number): ApprovalState {
  let s: ApprovalState = "pending";
  for (const r of [...records].filter((x) => x.version === version).sort((a, b) => a.at.localeCompare(b.at))) {
    s = r.action === "approved" ? "approved" : r.action === "changes_requested" ? "changes_requested" : "pending";
  }
  return s;
}
export function canUndo(records: ApprovalRecord[], version: number, undoMinutes: number, now = Date.now()) {
  const last = [...records].filter((x) => x.version === version).sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  return !!last && last.action === "approved" && now - Date.parse(last.at) <= undoMinutes * 60_000;
}
