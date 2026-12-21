import Link from "next/link";
import { loadMuse } from "@/components/muse/data";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { CHECK_LABELS, dayName, longDate, monthName, nextPayoutMonth, ymOf } from "@/lib/muse";
import { inr, dateLabel } from "@/lib/format";
import { requireUser } from "@/lib/auth";
import { isCrew, isMuseMember } from "@/lib/roles";
import { CrewHome } from "@/components/circle/Crew";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const me = await requireUser();
  if (isMuseMember(me.role)) return <MuseHome />;
  if (isCrew(me.role)) return <CrewHome />;
  return <Others />;
}

async function MuseHome() {
  const { user, v } = await loadMuse();
  if (!v) return <Unavailable user={user} />;
  const now = ymOf(v.serverTime ?? Date.now());
  const months = v.months ?? [];
  const cur = months.find((m) => m.month === now);
  const next = nextPayoutMonth(months);
  const shoot = (v.shoots ?? []).filter((s) => s.state !== "delivered" && s.state !== "shot").sort((a, b) => a.date.localeCompare(b.date))[0];
  const first = user.name.split(" ")[0];
  const done = Object.values(v.checklist ?? {}).filter(Boolean).length;
  const missing = Object.entries(v.checklist ?? {}).filter(([, ok]) => !ok);
  return (
    <MuseShell user={user} eyebrow={longDate(new Date(v.serverTime ?? Date.now()).toISOString().slice(0, 10))} title={`Hello, ${first}.`}>
      <div className="m-grid">
        <section className="m-card dark" aria-label="This month">
          <div className="m-label">{monthName(now)} so far</div>
          <div className="m-amt">{inr(cur?.line.total ?? 0)}</div>
          <p className="m-note">Counted. Sessions that are done and fully paid.</p>
          <div className="m-row"><span>Still processing<small>Sessions not done or not paid yet</small></span><b>{inr(cur?.line.processing ?? 0)}</b></div>
          <div className="m-row tot"><span>Next payout<small>{next ? `For ${monthName(next.month)}${v.bank ? `, to account ending ${v.bank.last4}` : ""}` : "Nothing to pay yet"}</small></span><b>{next ? dayName(next.payDate) : "–"}</b></div>
          {!v.bank && next && <p className="m-note">Add your bank account, or we cannot pay you.</p>}
          <Link className="m-btn w sm" href="/earnings">See how it is worked out</Link>
        </section>

        <section className="m-card" aria-label="Next shoot">
          <div className="m-label">Your next shoot</div>
          {shoot ? (
            <>
              <h2>{shoot.title}</h2>
              <div className="m-row"><span>Date and call time</span><b>{longDate(shoot.date)}{shoot.callTime ? `, ${shoot.callTime}` : ""}</b></div>
              <div className="m-row"><span>Place</span><b>{shoot.place}</b></div>
              <div className="m-row"><span>Models called</span><b>{shoot.called.join(", ")}</b></div>
              <div className="m-row"><span>Mood board{shoot.mood && <small>Version {shoot.mood.v}</small>}</span>
                {shoot.mood ? (shoot.needsAnswer ? <span className="m-chip wait">Needs your answer</span> : shoot.answer?.answer === "approved" ? <span className="m-chip ok">You approved</span> : <span className="m-chip wait">Change asked</span>) : <span className="m-chip">Not shared yet</span>}</div>
              <Link className="m-btn" href="/shoots">{shoot.needsAnswer ? "View mood board" : "Shoot details"}</Link>
            </>
          ) : <p className="m-note">No shoot is planned for you yet. The studio will tell you here.</p>}
        </section>

        <section className="m-card" aria-label="Profile">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}><h2>Your profile</h2><span className={"m-chip " + (done === 6 ? "ok" : "wait")}>{done} of 6 done</span></div>
          <div className="m-prog"><i style={{ width: `${(done / 6) * 100}%` }} /></div>
          {Object.entries(v.checklist ?? {}).map(([k, ok]) => (
            <div className="m-step" key={k}><span className={"m-tick" + (ok ? "" : " o")}>{ok ? "✓" : "!"}</span><span>{CHECK_LABELS[k]}{!ok && k === "bank" && <small className="m-note" style={{ display: "block" }}>We cannot pay you without it</small>}{!ok && k === "id" && <small className="m-note" style={{ display: "block" }}>The studio checks it after you add your PAN</small>}</span>{ok ? <span className="m-note">Done</span> : k === "id" ? <span className="m-note">Waiting</span> : <Link className="m-tab" href="/profile">Add</Link>}</div>
          ))}
          {missing.length === 0 && <p className="m-note">Everything is in place.</p>}
        </section>

        <section className="m-card" aria-label="Benefits">
          <h2>Your Circle benefits</h2>
          <div className="m-stats"><div className="m-stat"><b>{v.config?.discountPct}%</b><span>off Amour Estilo services</span></div><div className="m-stat"><b>{v.shootsLeft} of {v.config?.shootsPerYear}</b><span>shoots left this year</span></div></div>
          {v.model?.agreementAt && <p className="m-note">Counted from your agreement date, {dateLabel(v.model.agreementAt)}.</p>}
        </section>
      </div>
    </MuseShell>
  );
}

// The other member roles keep the portal they already had.
async function Others() {
  const { default: Old } = await import("./others");
  return <Old />;
}
