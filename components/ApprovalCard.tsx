"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { approvalAction } from "@/app/(member)/actions";
import type { ApprovalRecord, ApprovalState } from "@/lib/approvals";

const LABEL: Record<ApprovalState, string> = { pending: "Awaiting approval", approved: "Approved", changes_requested: "Changes requested" };
const WORD: Record<ApprovalRecord["action"], string> = { approved: "Approved", changes_requested: "Requested changes", undone: "Undid approval" };

export default function ApprovalCard(props: {
  campaignId: string; itemId: string; title: string; version: number; dueLabel: string; summary: string; details: string[];
  state: ApprovalState; canUndo: boolean; undoMinutes: number; history: { action: ApprovalRecord["action"]; note: string | null; at: string }[];
}) {
  const [mode, setMode] = useState<null | "confirm" | "changes">(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const label = props.itemId.includes("schedule") ? "schedule" : props.title.toLowerCase();

  const run = (action: "approve" | "changes" | "undo") =>
    start(async () => {
      const r = await approvalAction(props.campaignId, props.itemId, action, note);
      setError(r.error ?? "");
      if (!r.error) { setMode(null); setNote(""); router.refresh(); }
    });

  return (
    <section className="card" aria-labelledby={`t-${props.itemId}`}>
      <div className="between">
        <h3 id={`t-${props.itemId}`} className="h3s">{props.title}</h3>
        <span className={"chip " + props.state}>{LABEL[props.state]}</span>
      </div>
      <div className="label" style={{ margin: "6px 0 12px" }}>Version {props.version} · respond by {props.dueLabel}</div>
      <p style={{ margin: "0 0 10px" }}>{props.summary}</p>
      <ul className="dots">{props.details.map((d) => <li key={d}>{d}</li>)}</ul>

      {props.state === "approved" ? (
        <div style={{ marginTop: 14 }}>
          <p className="ok" style={{ margin: "0 0 8px" }}>You approved version {props.version}. The studio has been told.</p>
          {props.canUndo && <button className="link" disabled={pending} onClick={() => run("undo")}>Undo approval (within {props.undoMinutes} minutes)</button>}
        </div>
      ) : mode === "confirm" ? (
        <div className="confirm" role="group" aria-label="Confirm approval">
          <p style={{ margin: "0 0 10px" }}>Approve version {props.version} of the {label}? The studio will proceed with it. You can undo for {props.undoMinutes} minutes.</p>
          <button className="btn" disabled={pending} onClick={() => run("approve")}>{pending ? "Approving" : "Confirm approval"}</button>{" "}
          <button className="link" onClick={() => setMode(null)}>Cancel</button>
        </div>
      ) : mode === "changes" ? (
        <div className="confirm">
          <label className="field"><span>What should change?</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} /></label>
          <div style={{ marginTop: 10 }}>
            <button className="btn" disabled={pending} onClick={() => run("changes")}>{pending ? "Sending" : "Send to the studio"}</button>{" "}
            <button className="link" onClick={() => setMode(null)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 14 }}>
          <button className="btn" style={{ width: "100%" }} onClick={() => setMode("confirm")}>Approve {label}</button>
          <div style={{ marginTop: 6 }}><button className="link" onClick={() => setMode("changes")}>Request changes</button></div>
        </div>
      )}
      <div className="err" role="alert">{error}</div>

      {props.history.length > 0 && (
        <details style={{ marginTop: 10 }}>
          <summary className="label" style={{ cursor: "pointer" }}>History ({props.history.length})</summary>
          <ul className="hist">{props.history.map((h, i) => (
            <li key={i}><b>{WORD[h.action]}</b> · {new Date(h.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}{h.note ? <div className="note">“{h.note}”</div> : null}</li>
          ))}</ul>
        </details>
      )}
    </section>
  );
}
