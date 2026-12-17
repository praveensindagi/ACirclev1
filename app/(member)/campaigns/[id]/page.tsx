import Link from "next/link";
import { notFound } from "next/navigation";
import ApprovalCard from "@/components/ApprovalCard";
import { requireUser } from "@/lib/auth";
import { getProvider } from "@/lib/provider";
import { listApprovals } from "@/lib/db";
import { canUndo, stateOf } from "@/lib/approvals";
import { CONFIG } from "@/lib/config";
import { dateLabel } from "@/lib/format";

export default async function Campaign({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const c = await getProvider().campaign(user, params.id);
  if (!c) notFound();
  const records = await listApprovals(user.id);
  const waiting = c.items.filter((i) => stateOf(records.filter((r) => r.itemId === i.id), i.version) === "pending");

  return (
    <>
      <Link href="/campaigns" className="link">Campaigns</Link>
      <div style={{ marginTop: 16 }}><span className="chip">{c.status}</span> <span className="label">{c.tag}</span></div>
      <h1 style={{ marginTop: 10 }}>{c.name}</h1>
      <div className="between" style={{ marginTop: 14 }}><span className="label">Progress</span><span className="label">{Math.round((c.tasksDone / c.tasksTotal) * 100)}% · launch {dateLabel(c.launch)}</span></div>
      <div className="progress"><i style={{ width: `${(c.tasksDone / c.tasksTotal) * 100}%` }} /></div>

      {waiting.length > 0 && (
        <div className="card attention" role="status">
          <span className="label" style={{ color: "var(--warn)" }}>Needs your approval · {waiting.length}</span>
          {waiting.map((i) => <div key={i.id} className="between" style={{ marginTop: 8 }}><span>{i.title}, version {i.version}</span><span className="label">By {dateLabel(i.due)}</span></div>)}
        </div>
      )}

      {c.items.map((i) => {
        const rs = records.filter((r) => r.itemId === i.id);
        return (
          <div key={i.id} style={{ marginTop: 14 }}>
            <ApprovalCard campaignId={c.id} itemId={i.id} title={i.title} version={i.version} dueLabel={dateLabel(i.due)} summary={i.summary} details={i.details}
              state={stateOf(rs, i.version)} canUndo={canUndo(rs, i.version, CONFIG.approvalUndoMinutes)} undoMinutes={CONFIG.approvalUndoMinutes}
              history={rs.map((r) => ({ action: r.action, note: r.note, at: r.at })).reverse()} />
          </div>
        );
      })}

      {c.team.length > 0 && <><h2 className="sec">Team</h2><div className="card">{c.team.map((t) => <div key={t.name} className="between line"><span>{t.name}</span><span className="label">{t.role}</span></div>)}</div></>}
      {c.deliverables.length > 0 && <><h2 className="sec">Deliverables</h2><div className="card">{c.deliverables.map((d) => (
        <div key={d.title} className="between line"><span><span className={"dot" + (d.done ? " done" : "")} style={{ marginRight: 10 }} />{d.title}</span><span className="label">{dateLabel(d.due)}</span></div>))}</div></>}
      {c.activity.length > 0 && <><h2 className="sec">Activity</h2>{c.activity.map((a, i) => <div key={i} className="card" style={{ marginBottom: 10 }}><div className="label">{a.who} · {dateLabel(a.at)}</div><div style={{ marginTop: 4 }}>{a.text}</div></div>)}</>}
    </>
  );
}
