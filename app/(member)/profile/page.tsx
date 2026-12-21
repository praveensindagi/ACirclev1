import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { isCrew, isMuseMember } from "@/lib/roles";
import { CrewProfile } from "@/components/circle/Crew";
import { loadMuse } from "@/components/muse/data";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { BankForm, ProfileForm, SignForm } from "@/components/muse/Forms";
import { CHECK_LABELS } from "@/lib/muse";
import { dateLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Profile() {
  const me = await requireUser();
  if (isCrew(me.role)) return <CrewProfile />;
  if (!isMuseMember(me.role)) { const { default: Old } = await import("./others"); return <Old />; }
  const { user, v } = await loadMuse();
  if (!v) return <Unavailable user={user} />;
  const c = v.checklist!;
  return (
    <MuseShell user={user} eyebrow="Profile" title="About you.">
      <div className="m-grid">
        <section className="m-card" aria-label="Checklist">
          <h2>What the studio needs</h2>
          {Object.entries(c).map(([k, ok]) => <div className="m-step" key={k}><span className={"m-tick" + (ok ? "" : " o")}>{ok ? "✓" : "!"}</span><span>{CHECK_LABELS[k]}</span><span className="m-note">{ok ? "Done" : k === "id" ? "Studio checks it" : "To do"}</span></div>)}
          <p className="m-note">Your phone and email were fixed when you joined. Write to the studio to change them.</p>
        </section>
        <ProfileForm p={v.profile ?? {}} />
        {v.model?.agreementAt ? (
          <section className="m-card" aria-label="Agreement"><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>Agreement</h2><span className="m-chip ok">Signed</span></div>
            <p className="m-note">Signed {dateLabel(v.model.agreementAt)}. The studio keeps your signed copy with your typed name, the time, and a fingerprint of the exact text.</p></section>
        ) : <SignForm name={user.name} />}
        {v.bank ? (
          <section className="m-card" aria-label="Bank"><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>Bank and ID</h2><span className={"m-chip " + (c.id ? "ok" : "wait")}>{c.id ? "Checked" : "Studio will check"}</span></div>
            <div className="m-row"><span>{v.bank.holder}<small>IFSC {v.bank.ifsc}</small></span><b>•••• {v.bank.last4}</b></div>
            <p className="m-note">To change it, add the new details below. The studio checks them again.</p></section>
        ) : null}
        <BankForm holder={v.bank?.holder ?? user.name} />
        <section className="m-card"><h2>Account</h2><Link className="m-btn" href="/account" style={{ background: "transparent", color: "#0A0A0A", border: "1.5px solid #6b6b6b" }}>Change password</Link></section>
      </div>
    </MuseShell>
  );
}
