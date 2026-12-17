import { requireUser } from "@/lib/auth";
import { isCrew } from "@/lib/roles";
import { CrewShoots } from "@/components/circle/Crew";
import { loadMuse } from "@/components/muse/data";
import MuseShell from "@/components/muse/MuseShell";
import Unavailable from "@/components/muse/Unavailable";
import { MoodAnswer } from "@/components/muse/Forms";
import { dayName, longDate } from "@/lib/muse";
import { dateLabel } from "@/lib/format";

export const dynamic = "force-dynamic";
const STEPS = ["Planned by the studio", "Mood board shared", "You approve the mood board", "Shoot day", "Photos shared with you"];
const reached = (s: string, hasMood: boolean) => ({ draft: 0, published: hasMood ? 2 : 1, approved: 3, shot: 4, delivered: 5 }[s] ?? 0);

export default async function Shoots() {
  const me = await requireUser();
  if (isCrew(me.role)) return <CrewShoots />;
  const { user, v } = await loadMuse();
  if (!v) return <Unavailable user={user} />;
  const all = v.shoots ?? [];
  const upcoming = all.filter((s) => s.state !== "shot" && s.state !== "delivered").sort((a, b) => a.date.localeCompare(b.date));
  const past = all.filter((s) => s.state === "shot" || s.state === "delivered");
  const s = upcoming[0];
  return (
    <MuseShell user={user} eyebrow="Shoots" title={s ? s.title : "Your shoots."}>
      <div className="m-grid">
        {!s && <section className="m-card"><h2>No shoot planned yet</h2><p className="m-note">When the studio plans a shoot with you, the date, place, mood board and call time appear here.</p></section>}
        {s && (
          <>
            <section className="m-card" aria-label="The day">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>The day</h2><span className={"m-chip " + (s.state === "approved" ? "ok" : "wait")}>{s.state === "approved" ? "Mood board approved" : s.needsAnswer ? "Mood board waiting" : "Planned"}</span></div>
              <div className="m-row"><span>Date</span><b>{longDate(s.date)}</b></div>
              <div className="m-row"><span>Call time</span><b>{s.callTime || "To be told"}</b></div>
              <div className="m-row"><span>Place</span><b>{s.place}</b></div>
              <div className="m-row"><span>Models called</span><b>{s.called.join(", ")}</b></div>
              {s.brief && <p className="m-note">Brief: {s.brief}</p>}
              <ul className="m-miles">{STEPS.map((t, i) => <li key={t}><span className={"d" + (i < reached(s.state, Boolean(s.mood)) ? " on" : "")} aria-hidden="true" /><span>{t}{i < reached(s.state, Boolean(s.mood)) ? <span className="m-note"> · done</span> : null}</span></li>)}</ul>
            </section>
            <section className="m-card" aria-label="Mood board">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>Mood board{s.mood ? ` · version ${s.mood.v}` : ""}</h2>{s.mood && <span className="m-note">{dayName(new Date(s.mood.at).toISOString().slice(0, 10))}</span>}</div>
              {!s.mood ? <p className="m-note">The studio has not shared the mood board yet. We will tell you here.</p> : (
                <>
                  <div className="m-mood">{s.mood.items.map((i, k) => i.url ? <img key={k} src={i.url} alt={i.label} loading="lazy" /> : <div key={k} className="m-ph" style={{ aspectRatio: "4/5" }}>{i.label}</div>)}</div>
                  {s.mood.note && <p className="m-note">From the studio: {s.mood.note}</p>}
                  {s.mood.previous > 0 && <p className="m-note">This is version {s.mood.v}. The studio updated it after earlier answers.</p>}
                  {s.needsAnswer ? <MoodAnswer shootId={s.id} v={s.mood.v} /> : s.answer && <p role="status"><span className={"m-chip " + (s.answer.answer === "approved" ? "ok" : "wait")}>{s.answer.answer === "approved" ? "You approved this version" : "You asked for a change"}</span>{s.answer.note && <span className="m-note"> “{s.answer.note}”</span>}</p>}
                </>
              )}
            </section>
            {s.mySlot && <section className="m-card" aria-label="Call sheet"><h2>Your call</h2><div className="m-row"><span>{s.mySlot.time}<small>{s.mySlot.what}</small></span><b>You</b></div><p className="m-note">We remind you the day before.</p></section>}
          </>
        )}
        <section className="m-card" aria-label="Your shoots this year">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}><h2>Your shoots this year</h2><span className="m-chip">{v.shootsLeft} of {v.config?.shootsPerYear} left</span></div>
          {past.map((p) => <div className="m-row" key={p.id}><span>{p.title}<small>{dateLabel(p.date)} · {p.place}</small></span><span className={"m-chip " + (p.state === "delivered" ? "ok" : "")}>{p.state === "delivered" ? "Photos ready" : "Shot"}</span></div>)}
          {upcoming.slice(0, 3).map((p) => <div className="m-row" key={p.id}><span>{p.title}<small>{dateLabel(p.date)} · upcoming</small></span><span className="m-chip wait">Planned</span></div>)}
          {past.length + upcoming.length === 0 && <p className="m-note">Nothing yet.</p>}
        </section>
      </div>
    </MuseShell>
  );
}
