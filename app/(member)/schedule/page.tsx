import { isMuseMember } from "@/lib/roles";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProvider } from "@/lib/provider";
import { dateLabel } from "@/lib/format";

export default async function Schedule() {
  const user = await requireUser();
  if (isMuseMember(user.role)) redirect("/shoots");
  const events = (await getProvider().schedule(user)).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <div className="label">Schedule</div>
      <h1>What is coming up</h1>
      {events.length === 0 && <p className="note">Nothing scheduled yet.</p>}
      {events.map((e) => (
        <div key={e.id} className="card" style={{ marginTop: 12 }}>
          <div className="between"><span className="chip">{e.kind}</span><span className="label">{dateLabel(e.date)} · {e.time}</span></div>
          <h3 className="h3s" style={{ marginTop: 10 }}>{e.title}</h3>
          <p className="note" style={{ margin: "4px 0 0" }}>{e.place}</p>
        </div>
      ))}
    </>
  );
}
