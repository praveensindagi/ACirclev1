import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getProvider, toMember } from "@/lib/provider";
import { computeMonth } from "@/lib/royalty";
import { CONFIG } from "@/lib/config";
import { dateLabel, inr, monthLabel, nextMonth } from "@/lib/format";

// Read-only. Numbers come from the dashboard's bookings through the provider and the tested royalty engine.
export default async function Earnings({ searchParams }: { searchParams: { month?: string } }) {
  const user = await requireUser();
  const p = getProvider();
  const months = await p.months();
  const month = searchParams.month && months.includes(searchParams.month) ? searchParams.month : months[Math.max(0, months.length - 2)];
  const [bookings, member] = [await p.bookingsFor(user), toMember(user)];
  const calc = async (m: string) => computeMonth({ member, bookings, brandNetRevenuePaise: await p.brandNetRevenue(m), month: m });
  const r = await calc(month);
  const history = await Promise.all(months.map(async (m) => ({ m, r: await calc(m) })));
  const payDate = (m: string) => `${nextMonth(m)}-${String(CONFIG.payoutDay).padStart(2, "0")}`;

  return (
    <>
      <div className="label">Earnings · {monthLabel(month)}</div>
      <h1>Your royalty</h1>
      <div className="tabs" style={{ marginTop: 14 }}>
        {months.map((m) => <Link key={m} href={`/earnings?month=${m}`} className={"tabl" + (m === month ? " on" : "")}>{monthLabel(m).split(" ")[0]}</Link>)}
      </div>

      <section className="card">
        <div className="label">Earned this month</div>
        <div className="big">{inr(r.totalPaise)}</div>
        <div className="between divider">
          <div><div className="label">Pending</div><div className="mid">{inr(r.pendingPaise)}</div></div>
          <div style={{ textAlign: "right" }}><div className="label">Payout date</div><div className="mid">{dateLabel(payDate(month))}</div></div>
        </div>
        {r.carryForwardPaise < 0 && <p className="note" style={{ marginBottom: 0 }}>A refund exceeds this month’s royalty, so {inr(-r.carryForwardPaise)} carries into the next payout.</p>}
      </section>

      <h2 className="sec">How it adds up</h2>
      <section className="card">
        {member.role === "makeup_artist" ? (
          <div className="between line"><span>Completed bookings<div className="label">{r.lines.length} × {inr(member.flatPaise ?? 0)}</div></span><span>{inr(r.flatPaise)}</span></div>
        ) : (
          <div className="between line"><span>Own-code bookings<div className="label">{member.ratePercent}% of {inr(r.lines.reduce((s, l) => s + l.receivedPaise, 0))}</div></span><span>{inr(r.ownPaise)}</span></div>
        )}
        {member.sharePercent ? <div className="between line"><span>Brand-wide share<div className="label">{member.sharePercent}% of {inr(await p.brandNetRevenue(month))}</div></span><span>{inr(r.sharePaise)}</span></div> : null}
        {r.adjustmentPaise !== 0 && <div className="between line"><span>Refund adjustments</span><span>{inr(r.adjustmentPaise)}</span></div>}
        <div className="between line"><b className="label">Total</b><b>{inr(r.totalPaise)}</b></div>
      </section>

      <h2 className="sec">Cleared bookings</h2>
      <section className="card">
        {r.lines.length === 0 && <p className="note" style={{ margin: 0 }}>No cleared bookings this month. Earnings can be zero in a slow month.</p>}
        {r.lines.map((l) => (
          <div key={l.bookingId} className="between line"><span>{l.client} · {l.service}<div className="label">{inr(l.receivedPaise)} received · {l.ratePercent ? `${l.ratePercent}%` : "flat"}{l.kind === "repeat" ? " · repeat client" : ""}</div></span><span>{inr(l.royaltyPaise)}</span></div>
        ))}
        {r.adjustments.map((a) => <div key={a.bookingId} className="between line"><span>{a.client}<div className="label">{a.reason}</div></span><span>{inr(a.royaltyPaise)}</span></div>)}
      </section>

      <h2 className="sec">Payout history</h2>
      <section className="card">
        {history.map(({ m, r: x }) => {
          const paid = Date.parse(payDate(m)) <= Date.now();
          return <div key={m} className="between line"><span>{dateLabel(payDate(m))}<div className="label">For {monthLabel(m)}</div></span><span>{inr(x.payablePaise)} <span className={"chip " + (paid ? "approved" : "pending")}>{paid ? "Paid" : "Due"}</span></span></div>;
        })}
      </section>
      <p className="note">Royalty is paid on the {CONFIG.payoutDay}th for bookings cleared the month before. Refunds after a payout come off the next one.</p>
    </>
  );
}
