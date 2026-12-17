"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addApproval, getMeasurements, listApprovals, saveMeasurements } from "@/lib/db";
import { FIELDS, filledCount, isComplete, parseMeasurements, type FieldKey, type Measurements } from "@/lib/measurements";
import { getProvider } from "@/lib/provider";
import { canUndo, stateOf, type ApprovalState } from "@/lib/approvals";
import { CONFIG } from "@/lib/config";

export type MeasureResult = { error?: string; filled: number; complete: boolean; values: Measurements };

export async function saveMeasurementsAction(formData: FormData): Promise<MeasureResult> {
  const user = await requireUser();
  const current = await getMeasurements(user.id);
  const fail = (error: string): MeasureResult => ({ error, filled: filledCount(current), complete: isComplete(current), values: current });
  if (user.role === "admin") return fail("Admins do not have measurements.");

  const unit = formData.get("unit") === "in" ? "in" : "cm";
  const raw: Partial<Record<FieldKey, string>> = {};
  for (const f of FIELDS) raw[f.key] = String(formData.get(f.key) ?? "");
  const parsed = parseMeasurements(raw, unit);
  if ("error" in parsed && parsed.error) return fail(parsed.error);

  // Values left blank keep what was saved before, so partial progress is never lost.
  const saved = await saveMeasurements(user.id, { ...parsed.values, unit });
  revalidatePath("/profile");
  return { filled: filledCount(saved), complete: isComplete(saved), values: saved };
}

export type ApprovalResult = { error?: string; state: ApprovalState; canUndo: boolean };

export async function approvalAction(campaignId: string, itemId: string, action: "approve" | "changes" | "undo", note?: string): Promise<ApprovalResult> {
  const user = await requireUser();
  // Access control: the item must belong to a campaign this member can see.
  const campaign = await getProvider().campaign(user, campaignId);
  const item = campaign?.items.find((i) => i.id === itemId);
  const records = await listApprovals(user.id, itemId);
  const state = item ? stateOf(records, item.version) : "pending";
  const undoable = item ? canUndo(records, item.version, CONFIG.approvalUndoMinutes) : false;
  if (!campaign || !item) return { error: "This item is not available to you.", state, canUndo: false };

  const done = async (rec: "approved" | "changes_requested" | "undone", n: string | null): Promise<ApprovalResult> => {
    await addApproval({ userId: user.id, itemId, action: rec, note: n, version: item.version });
    const next = await listApprovals(user.id, itemId);
    revalidatePath(`/campaigns/${campaignId}`);
    revalidatePath("/dashboard");
    return { state: stateOf(next, item.version), canUndo: canUndo(next, item.version, CONFIG.approvalUndoMinutes) };
  };

  if (action === "approve") {
    if (state === "approved") return { error: "Already approved.", state, canUndo: undoable };
    return done("approved", null);
  }
  if (action === "undo") {
    if (!undoable) return { error: `Approvals can only be undone for ${CONFIG.approvalUndoMinutes} minutes.`, state, canUndo: false };
    return done("undone", null);
  }
  const text = (note ?? "").trim();
  if (state === "approved") return { error: "Undo your approval first, then request changes.", state, canUndo: undoable };
  if (text.length < 3) return { error: "Tell the studio what to change.", state, canUndo: undoable };
  if (text.length > 500) return { error: "Keep the note under 500 characters.", state, canUndo: undoable };
  return done("changes_requested", text);
}
