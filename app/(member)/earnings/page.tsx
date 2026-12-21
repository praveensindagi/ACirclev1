import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { isCrew, isMuseMember } from "@/lib/roles";
import { CrewEarnings } from "@/components/circle/Crew";
import { loadMuse } from "@/components/muse/data";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { dayName, monthName, pctOf, ymOf, type MuseMonth } from "@/lib/muse";
import { inr } from "@/lib/format";

export const dynamic = "force-dynamic";
type SP = { v?: string; m?: string };

export default async function Earnings({ searchParams }: { searchParams: SP }) {
  const me = await requireUser();
  if (isCrew(me.role)) return <CrewEarnings />;
  if (!isMuseMember(me.role)) { const { default: Old } = await import("./others"); return <Old searchParams={searchParams as { month?: string }} />; }
  const { user, v } = await loadMuse();
  if (!v) return <Unavailable user={user} />;
  const months = [...(v.months ?? [])].sort((a, b) => (a.month < b.month ? 1 : -1));
  const now = ymOf(v.serverTime ?? Date.now());
  const sel = months.find((m) => m.month === searchParams.m) ?? months.find((m) => m.month === now) ?? months[0];
  const view = searchParams.v === "day" || searchParams.v === "year" ? searchParams.v : "month";
  const q = (o: SP) => `/earnings?${new URLSearchParams({ v: view, ...(sel ? { m: sel.month } : {}), ...o } as Record<string, string>)}`;

  return (
    <MuseShell user={user} eyebrow="Earnings" title="What you earned.">
      <nav className="m-seg" aria-label="View">
        {(["day", "month", "year"] as const).map((k) => <Link key={k} href={q({ v: k })} className={view === k ? "on" : ""} aria-current={view === k ? "true" : undefined}><span style={{ display: "contents" }}>{k[0].toUpperCase() + k.slice(1)}</span></Link>)}
      </nav>
      {!sel ? (
        <section className="m-card"><h2>Nothing yet</h2><p className="m-note">Your first month appears here after the studio has counted a booking. Money shows as processing first, and counts once the session is done and fully paid.</p></section>
      ) : view === "year" ? <Year months={months} sel={sel} q={q} /> : (
        <>
          {months.length > 1 && <nav className="m-tabs" style={{ display: "flex", overflowX: "auto", padding: 0 }} aria-label="Month">{months.slice(0, 12).map((m) => <Link key={m.month} className={"m-tab" + (m.month === sel.month ? " on" : "")} href={q({ m: m.month })}>{monthName(m.month, true)}</Link>)}</nav>}
          {view === "day" ? <Day m={sel} amb={user.role === "brand_ambassador"} /> : <Month m={sel} months={months} q={q} amb={user.role === "brand_ambassador"} />}
        </>
      )}
    </MuseShell>
  );
}

const Status = ({ m }: { m: MuseMonth }) => m.status === "paid" ? <span className="m-chip ok">Paid {inr(m.line.total)}</span> : m.status === "closed" ? <span className="m-chip wait">Closed, pays {dayName(m.payDate)}</span> : <span className="m-chip wait">Open, pays {dayName(m.payDate)}</span>;

function Month({ m, months, q, amb }: { m: MuseMonth; months: MuseMonth[]; q: (o: SP) => string; amb: boolean }) {
  const l = m.line;
  const last6 = months.slice(0, 6).reverse();
  const max = Math.max(1, ...last6.map((x) => x.line.total + (x.status === "open" ? x.line.processing : 0)));
  return (
    <div className="m-grid">
      <section className="m-card dark" aria-label={monthName(m.month)}>
        <div className="m-label">{monthName(m.month)} · counted</div>
        <div className="m-amt">{inr(l.total)}</div>
        {amb && <div className="m-row"><span>Pool share<small>{m.split === "equal" ? "Shared equally" : `${pctOf(m.shareBp)} of the pool`}</small></span><b>{inr(l.pool)}</b></div>}
        <div className="m-row"><span>Your promo code<small>{l.promoBookings} bookings, {inr(l.promoNet)} net sales</small></span><b>{inr(l.promo)}</b></div>
        <div className="m-row"><span>Referrals<small>{l.referrals} booked</small></span><b>{inr(l.referral)}</b></div>
        {m.status === "open" && <div className="m-row tot"><span>Still processing<small>Not counted yet</small></span><b>{inr(l.processing)}</b></div>}
        <Status m={m} />
        {m.paid && <p className="m-note">Reference {m.paid.ref}</p>}
      </section>
      {amb && <section className="m-card" aria-label="Pool share">
        <h2>How your pool share is worked out</h2>
        <div className="m-row"><span>Net sales cleared in {monthName(m.month, true)}<small>Without GST, all clients</small></span><b>{inr(m.net)}</b></div>
        <div className="m-row"><span>Circle pool<small>A share of net sales</small></span><b>{inr(m.pool)}</b></div>
        <div className="m-row"><span>Your share<small>Set by the studio</small></span><b>{m.split === "equal" ? "Equal" : pctOf(m.shareBp)}</b></div>
        <div className="m-row tot"><span>Your pool earning</span><b>{inr(l.pool)}</b></div>
        <p className="m-note">Client names are never shown to you.</p>
      </section>}
      <section className="m-card" aria-label="Months">
        <h2>Last six months</h2>
        <div className="m-bars" role="img" aria-label={"Earnings by month: " + last6.map((x) => `${monthName(x.month, true)} ${inr(x.line.total)}`).join(", ")}>
          {last6.map((x) => <div key={x.month}><i style={{ height: `${(x.line.total / max) * 100}%` }} />{x.status === "open" && x.line.processing > 0 && <i className="p" style={{ height: `${(x.line.processing / max) * 100}%` }} />}<span>{monthName(x.month, true)}</span></div>)}
        </div>
        <p className="m-note">Solid is counted. Striped is still processing.</p>
        {months.slice(0, 4).map((x) => <div className="m-row" key={x.month}><span><Link href={q({ m: x.month })}>{monthName(x.month)}</Link>{x.paid && <small>Paid · {x.paid.ref}</small>}</span><Status m={x} /></div>)}
      </section>
      <section className="m-card" aria-label="Days">
        <h2>{monthName(m.month)}, day by day</h2>
        <Days m={m} />
      </section>
    </div>
  );
}

function Days({ m }: { m: MuseMonth }) {
  const net = new Map(m.days.map((d) => [d.date, d.net]));
  return (
    <>
      {m.line.days.length === 0 && <p className="m-note">No booking has cleared in this month yet.</p>}
      {m.line.days.map((d) => <div className="m-row" key={d.date}><span>{dayName(d.date)}<small>Net cleared {inr(net.get(d.date) ?? 0)}</small></span><b>{inr(d.pool)}</b></div>)}
      {m.status === "open" && m.line.processingPool > 0 && <div className="m-row"><span>Session done, payment pending</span><span className="m-chip wait">Processing {inr(m.line.processingPool)}</span></div>}
      <div className="m-row tot"><span>Pool share, {monthName(m.month, true)}</span><b>{inr(m.line.pool)}</b></div>
      <p className="m-note">Each day is your share of what cleared that day. They add up to your pool share.</p>
    </>
  );
}
function Day({ m, amb }: { m: MuseMonth; amb: boolean }) { return <section className="m-card"><h2>{monthName(m.month)}, day by day</h2>{amb ? <Days m={m} /> : <p className="m-note">Day by day shows the pool share, which is for brand ambassadors. Your promo code and referral earnings are in the month view.</p>}</section>; }

function Year({ months, sel, q }: { months: MuseMonth[]; sel: MuseMonth; q: (o: SP) => string }) {
  const y = sel.month.slice(0, 4);
  const inY = months.filter((m) => m.month.startsWith(y));
  const counted = inY.reduce((a, m) => a + m.line.total, 0);
  const paid = inY.reduce((a, m) => a + (m.paid ? m.line.total : 0), 0);
  return (
    <div className="m-grid">
      <section className="m-card dark"><div className="m-label">{y} · counted</div><div className="m-amt">{inr(counted)}</div>
        <div className="m-row"><span>Paid to your bank</span><b>{inr(paid)}</b></div><div className="m-row tot"><span>Counted, not paid yet</span><b>{inr(counted - paid)}</b></div></section>
      <section className="m-card"><h2>Month by month</h2>
        {inY.map((m) => <div className="m-row" key={m.month}><span><Link href={q({ v: "month", m: m.month })}>{monthName(m.month)}</Link></span><span style={{ display: "flex", gap: 10, alignItems: "baseline" }}><Status m={m} /></span></div>)}
        <div className="m-row tot"><span>Total</span><b>{inr(counted)}</b></div></section>
    </div>
  );
}
