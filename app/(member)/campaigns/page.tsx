import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getProvider } from "@/lib/provider";
import { dateLabel } from "@/lib/format";

export default async function Campaigns() {
  const user = await requireUser();
  const campaigns = await getProvider().campaigns(user);
  return (
    <>
      <div className="label">Campaigns</div>
      <h1>Your campaigns</h1>
      {campaigns.map((c) => (
        <Link key={c.id} href={`/campaigns/${c.id}`} className="card row-card" style={{ marginTop: 12 }}>
          <div className="between"><h3 className="h3s">{c.name}</h3><span className="chip">{c.status}</span></div>
          <div className="label" style={{ margin: "4px 0 8px" }}>{c.tag} · launch {dateLabel(c.launch)}</div>
          <div className="progress"><i style={{ width: `${(c.tasksDone / c.tasksTotal) * 100}%` }} /></div>
          <div className="note" style={{ marginTop: 6 }}>{c.tasksDone} of {c.tasksTotal} tasks</div>
        </Link>
      ))}
    </>
  );
}
