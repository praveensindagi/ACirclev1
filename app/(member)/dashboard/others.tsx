import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getProvider } from "@/lib/provider";
import { listApprovals } from "@/lib/db";
import { stateOf } from "@/lib/approvals";
import { ROLES } from "@/lib/roles";
import { dateLabel } from "@/lib/format";

// Home is about work only. Money lives on the Earnings tab.
export default async function Home() {
  const user = await requireUser();
  const p = getProvider();
  const [campaigns, schedule, records] = await Promise.all([p.campaigns(user), p.schedule(user), listApprovals(user.id)]);

  const pending = campaigns.flatMap((c) => c.items.map((i) => ({ c, i }))).filter(({ i }) => stateOf(records.filter((r) => r.itemId === i.id), i.version) === "pending");
  const soon = Date.now() + 7 * 86_400_000;
  const due = campaigns.flatMap((c) => c.milestones.filter((m) => !m.done && Date.parse(m.date) <= soon && Date.parse(m.date) >= Date.now() - 86_400_000)).length;
  const active = campaigns.find((c) => c.status === "In production");

  return (
    <>
      <div className="label">{ROLES[user.role]}</div>
      <h1>Good day, {user.name.split(" ")[0]}</h1>
      <p className="note">Your work this week. Earnings are on the Earnings tab.</p>

      <div className="grid" style={{ marginTop: 18 }}>
        <div className="card"><div className="n">{due}</div><div className="label">Tasks due this week</div></div>
        <div className="card"><div className="n">{pending.length}</div><div className="label">Waiting for your approval</div></div>
      </div>

      {active && (
        <>
          <h2 className="sec">Ongoing project</h2>
          <section className="card">
            <div className="between"><span className="chip progress-chip">{active.status}</span><span className="label">{active.tag}</span></div>
            <h3 className="h3l">{active.name}</h3>
            <p className="note">{active.blurb}</p>
            <div className="between" style={{ marginTop: 14 }}><span className="label">Progress</span><span className="label">{Math.round((active.tasksDone / active.tasksTotal) * 100)}%</span></div>
            <div className="progress"><i style={{ width: `${(active.tasksDone / active.tasksTotal) * 100}%` }} /></div>
            <ol className="miles">{active.milestones.map((m) => (
              <li key={m.label}><span className={"dot" + (m.done ? " done" : "")} /><div>{m.label}<div className="label">{dateLabel(m.date)}</div></div></li>
            ))}</ol>
            <Link className="btn block" href={`/campaigns/${active.id}`}>Open project</Link>
          </section>
        </>
      )}

      <div className="between sec"><h2 style={{ margin: 0 }}>Upcoming previews</h2><Link className="link" href="/schedule">See all</Link></div>
      <div className="hscroll">
        {pending.map(({ c, i }) => (
          <Link key={i.id} href={`/campaigns/${c.id}`} className="card preview">
            <div className="ph"><span className="label">{i.kind === "mood_board" ? "Preview · mood board" : "Preview · schedule"}</span></div>
            <div className="between"><span className="chip pending">Needs review</span><span className="label">By {dateLabel(i.due)}</span></div>
            <h3 className="h3s" style={{ marginTop: 10 }}>{i.title}, v{i.version}</h3>
          </Link>
        ))}
        {schedule.slice(0, 3).map((e) => (
          <div key={e.id} className="card preview">
            <div className="ph"><span className="label">Preview · {e.kind.toLowerCase()}</span></div>
            <div className="between"><span className="chip">{e.kind}</span><span className="label">{dateLabel(e.date)}</span></div>
            <h3 className="h3s" style={{ marginTop: 10 }}>{e.title}</h3><p className="note" style={{ margin: 0 }}>{e.time} · {e.place}</p>
          </div>
        ))}
      </div>

      <div className="between sec"><h2 style={{ margin: 0 }}>Campaigns</h2><Link className="link" href="/campaigns">All</Link></div>
      {campaigns.map((c) => (
        <Link key={c.id} href={`/campaigns/${c.id}`} className="card row-card">
          <div className="between"><span>{c.name}</span><span className="chip">{c.status}</span></div>
          <div className="label" style={{ marginTop: 4 }}>{c.tag}</div>
          <div className="note" style={{ marginTop: 8 }}>{c.tasksDone} of {c.tasksTotal} tasks</div>
        </Link>
      ))}
    </>
  );
}
