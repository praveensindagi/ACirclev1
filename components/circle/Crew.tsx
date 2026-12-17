import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCircle, type CrewShoot, type CrewView } from "@/lib/circle";
import { isCrew } from "@/lib/roles";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { CrewBankForm, CrewProfileForm } from "./CrewForms";
import { longDate, dayName } from "@/lib/muse";
import { dateLabel, inr } from "@/lib/format";
import type { User } from "@/lib/db";

export async function loadCrew(): Promise<{ user: User; v: CrewView | null }> {
  const user = await requireUser();
  if (!isCrew(user.role)) redirect("/dashboard");
  try { const v = await getCircle().crew(user); return { user, v: v.found ? v : null }; } catch { return { user, v: null }; }
}

const roleName = (r: string) => (r === "photographer" ? "photographer" : "makeup artist");
const upcoming = (s: CrewShoot) => !["shot", "delivered"].includes(s.state);
const feeLine = (s: CrewShoot) => (s.paid ? `Paid ${dayName(new Date(s.paid.at).toISOString().slice(0, 10))}` : ["shot", "delivered"].includes(s.state) ? "Earned, to be paid" : "On the day it is done");

export async function CrewHome() {
  const { user, v } = await loadCrew();
  if (!v) return <Unavailable user={user} />;
  const shoots = v.shoots ?? [], t = v.totals!;
  const next = shoots.filter(upcoming).sort((a, b) => a.date.localeCompare(b.date))[0];
  const first = user.name.split(" ")[0];
  return (
    <MuseShell user={user} eyebrow={roleName(user.role)} title={`Hello, ${first}.`}>
      <div className="m-grid">
        <section className="m-card dark" aria-label="Fees">
          <div className="m-label">Earned, to be paid</div>
          <div className="m-amt">{inr(t.earnedPaise)}</div>
          <p className="m-note">Fees for shoots that are done and not yet paid.</p>
          <div className="m-row"><span>Coming up<small>Fees for shoots not done yet</small></span><b>{inr(t.upcomingPaise)}</b></div>
          <div className="m-row tot"><span>Paid so far</span><b>{inr(t.paidPaise)}</b></div>
          {!v.crew?.bank && <p className="m-note">Add how we should pay you, or we cannot pay you.</p>}
          <Link className="m-btn w sm" href="/earnings">See every fee</Link>
        </section>
        <section className="m-card" aria-label="Next shoot">
          <h2>{next ? "Your next shoot" : "No shoot yet"}</h2>
          {next ? (<>
            <div className="m-row"><span>{next.title}</span><b>{longDate(next.date)}</b></div>
            <div className="m-row"><span>Call time</span><b>{next.callTime || "To be told"}</b></div>
            <div className="m-row"><span>Place</span><b>{next.place}</b></div>
            <div className="m-row"><span>Your fee</span><b>{inr(next.feePaise)}</b></div>
            <Link className="m-btn w sm" href="/shoots">Open the brief</Link>
          </>) : <p className="m-note">When the studio puts you on a shoot, the date, place, brief, mood board and your fee appear here.</p>}
        </section>
      </div>
    </MuseShell>
  );
}

export async function CrewShoots() {
  const { user, v } = await loadCrew();
  if (!v) return <Unavailable user={user} />;
  const all = v.shoots ?? [];
  const up = all.filter(upcoming).sort((a, b) => a.date.localeCompare(b.date));
  const past = all.filter((s) => !upcoming(s));
  return (
    <MuseShell user={user} eyebrow="Shoots" title={up[0] ? up[0].title : "Your shoots."}>
      <div className="m-grid">
        {!up.length && <section className="m-card"><h2>No shoot planned yet</h2><p className="m-note">When the studio puts you on a shoot, everything for the day is here.</p></section>}
        {up.map((s) => (
          <section className="m-card" key={s.id} aria-label={s.title}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>{s.title}</h2><span className="m-chip wait">{longDate(s.date)}</span></div>
            <div className="m-row"><span>Call time</span><b>{s.callTime || "To be told"}</b></div>
            <div className="m-row"><span>Place</span><b>{s.place}</b></div>
            <div className="m-row"><span>Models called</span><b>{s.models.join(", ") || "To be told"}</b></div>
            <div className="m-row"><span>Your fee<small>{feeLine(s)}</small></span><b>{inr(s.feePaise)}</b></div>
            {s.brief && <p className="m-note">Brief: {s.brief}</p>}
            {s.callSheet.length > 0 && <><h2 style={{ marginTop: 8 }}>Call sheet</h2>{s.callSheet.map((c, i) => <div className="m-row" key={i}><span>{c.what}</span><b>{c.time}</b></div>)}</>}
            {s.mood && <><h2 style={{ marginTop: 8 }}>Mood board · version {s.mood.v}</h2>
              <div className="m-mood">{s.mood.items.map((i, k) => i.url ? <img key={k} src={i.url} alt={i.label} loading="lazy" /> : <div key={k} className="m-ph" style={{ aspectRatio: "4/5" }}>{i.label}</div>)}</div>
              {s.mood.note && <p className="m-note">From the studio: {s.mood.note}</p>}</>}
          </section>
        ))}
        {past.length > 0 && <section className="m-card"><h2>Done</h2>{past.map((s) => <div className="m-row" key={s.id}><span>{s.title}<small>{longDate(s.date)}</small></span><b>{inr(s.feePaise)}</b></div>)}</section>}
      </div>
    </MuseShell>
  );
}

export async function CrewEarnings() {
  const { user, v } = await loadCrew();
  if (!v) return <Unavailable user={user} />;
  const all = [...(v.shoots ?? [])].sort((a, b) => b.date.localeCompare(a.date)), t = v.totals!;
  return (
    <MuseShell user={user} eyebrow="Earnings" title="What you earned.">
      <div className="m-grid">
        <section className="m-card dark"><div className="m-label">Paid so far</div><div className="m-amt">{inr(t.paidPaise)}</div>
          <div className="m-row"><span>Earned, to be paid</span><b>{inr(t.earnedPaise)}</b></div><div className="m-row tot"><span>Coming up</span><b>{inr(t.upcomingPaise)}</b></div></section>
        <section className="m-card"><h2>Every shoot</h2>
          {!all.length ? <p className="m-note">Nothing yet. Each shoot you are on is listed here with its fee.</p> : all.map((s) => (
            <div className="m-row" key={s.id}><span>{s.title}<small>{longDate(s.date)} · {feeLine(s)}{s.paid ? `, ref ${s.paid.ref}` : ""}</small></span><b>{inr(s.feePaise)}</b></div>))}
          <p className="m-note">A fee counts as earned once the studio marks the shoot as done. The studio sets each fee and shows it before the day.</p></section>
      </div>
    </MuseShell>
  );
}

export async function CrewProfile() {
  const { user, v } = await loadCrew();
  if (!v) return <Unavailable user={user} />;
  const c = v.crew!;
  return (
    <MuseShell user={user} eyebrow="Profile" title="About you.">
      <div className="m-grid">
        <section className="m-card"><h2>What the studio needs</h2>
          {[["Agreement signed", Boolean(c.agreementAt)], ["How we pay you", Boolean(c.bank)], ["Phone and city", Boolean(c.profile?.phone && c.profile?.city)]].map(([k, ok]) => (
            <div className="m-step" key={String(k)}><span className={"m-tick" + (ok ? "" : " o")}>{ok ? "✓" : "!"}</span><span>{k}</span><span className="m-note">{ok ? "Done" : "To do"}</span></div>))}
          {c.agreementAt && <p className="m-note">Agreement signed {dateLabel(c.agreementAt)}. Your email is fixed. Write to the studio to change it.</p>}
        </section>
        <CrewProfileForm p={c.profile ?? {}} />
        {c.bank && <section className="m-card"><h2>Payment details</h2><div className="m-row"><span>{c.bank.holder}</span><b>•••• {c.bank.last4}</b></div><p className="m-note">To change it, add the new details below.</p></section>}
        <CrewBankForm holder={c.bank?.holder ?? user.name} />
        <section className="m-card"><h2>Account</h2><Link className="m-btn" href="/account" style={{ background: "transparent", color: "#0A0A0A", border: "1.5px solid #6b6b6b" }}>Change password</Link></section>
      </div>
    </MuseShell>
  );
}
