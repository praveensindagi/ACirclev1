import { loadMuse } from "@/components/muse/data";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { CopyButton } from "@/components/muse/Forms";
import { monthName, pctOf, ymOf } from "@/lib/muse";
import { inr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Code() {
  const { user, v } = await loadMuse();
  if (!v) return <Unavailable user={user} />;
  const code = v.model?.code ?? "";
  const now = ymOf(v.serverTime ?? Date.now());
  const cur = (v.months ?? []).find((m) => m.month === now);
  return (
    <MuseShell user={user} eyebrow="My code" title="Your promo code.">
      <div className="m-grid">
        <section className="m-card dark">
          <div className="m-label">Share this code</div>
          <div className="m-amt" style={{ letterSpacing: "0.04em" }}>{code || "Not set yet"}</div>
          <p className="m-note">{code ? `Anyone who books with it gets a welcome from us, and you earn ${pctOf(v.config?.promoBp ?? 1000)} of the net amount once the session is done and fully paid.` : "The studio gives you a personal code. It will appear here."}</p>
          {code && <CopyButton text={code} label="Copy code" />}
        </section>
        <section className="m-card">
          <h2>{monthName(now)}</h2>
          <div className="m-row"><span>Bookings with your code</span><b>{cur?.line.promoBookings ?? 0}</b></div>
          <div className="m-row"><span>Net sales from them</span><b>{inr(cur?.line.promoNet ?? 0)}</b></div>
          <div className="m-row"><span>You earned</span><b>{inr(cur?.line.promo ?? 0)}</b></div>
          <div className="m-row"><span>Referrals who booked<small>{inr(v.config?.referralPaise ?? 50000)} each</small></span><b>{cur?.line.referrals ?? 0}</b></div>
          <p className="m-note">Bookings you make for yourself do not earn code earnings. The studio counts referrals.</p>
        </section>
      </div>
    </MuseShell>
  );
}
