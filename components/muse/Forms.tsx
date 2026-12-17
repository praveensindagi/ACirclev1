"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AGREEMENT } from "@/lib/agreement";
import { answerMoodAction, saveBankAction, saveProfileAction, signAgreementAction } from "@/app/(member)/muse-actions";
import type { MuseProfile, Result } from "@/lib/muse";

const TONES = ["#F6DEC9", "#F0D2B6", "#EBC9A8", "#E2BA97", "#DDB087", "#C99668", "#B98458", "#A9744C", "#8A5A38", "#6B4328"];

function useSubmit(action: (f: FormData) => Promise<Result>, ok: string) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setMsg(null);
    start(async () => { const r = await action(f); setMsg(r.ok ? { ok: true, text: ok } : { ok: false, text: r.error }); if (r.ok) router.refresh(); });
  };
  return { msg, pending, submit };
}
const Msg = ({ m }: { m: { ok: boolean; text: string } | null }) => <p className={m?.ok ? "m-okmsg" : "m-err"} role={m?.ok ? "status" : "alert"}>{m?.text ?? ""}</p>;
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="m-field"><label>{label}{children}</label></div>;

export function ProfileForm({ p }: { p: MuseProfile }) {
  const { msg, pending, submit } = useSubmit(saveProfileAction, "Saved.");
  const me = p.measurements ?? {};
  return (
    <form onSubmit={submit} className="m-card" style={{ gap: 16 }}>
      <h2>Your details, skin tone and measurements</h2>
      <Field label="Full name"><input name="fullName" defaultValue={p.fullName ?? ""} autoComplete="name" maxLength={80} /></Field>
      <Field label="Date of birth"><input name="dob" type="date" defaultValue={p.dob ?? ""} /></Field>
      <div className="m-field"><span style={{ fontSize: 15, fontWeight: 600 }}>Skin tone, 1 lightest to 10 deepest</span>
        <div className="m-sw" role="radiogroup" aria-label="Skin tone" style={{ display: "grid", gap: 8 }}>
          {TONES.map((c, i) => <label key={i} title={`Number ${i + 1}`}><input type="radio" name="skinTone" value={i + 1} defaultChecked={p.skinTone === i + 1} aria-label={`Skin tone ${i + 1}`} /><i style={{ background: c }} /></label>)}
        </div></div>
      <Field label="Undertone"><select name="undertone" defaultValue={p.undertone ?? ""}><option value="">Not sure</option><option value="warm">Warm</option><option value="cool">Cool</option><option value="neutral">Neutral</option></select></Field>
      <div className="m-two"><Field label="Height, cm"><input name="height" inputMode="decimal" defaultValue={me.height ?? ""} /></Field><Field label="Shoe, UK"><input name="shoe" inputMode="decimal" defaultValue={me.shoe ?? ""} /></Field></div>
      <div className="m-two"><Field label="Bust, cm"><input name="bust" inputMode="decimal" defaultValue={me.bust ?? ""} /></Field><Field label="Waist, cm"><input name="waist" inputMode="decimal" defaultValue={me.waist ?? ""} /></Field></div>
      <div className="m-two"><Field label="Hips, cm"><input name="hips" inputMode="decimal" defaultValue={me.hips ?? ""} /></Field><Field label="Dress size"><input name="dress" defaultValue={me.dress ?? ""} placeholder="S, M, UK 8" /></Field></div>
      <Field label="Allergies or skin notes"><textarea name="notes" defaultValue={p.notes ?? ""} maxLength={300} /></Field>
      <Msg m={msg} />
      <button className="m-btn" disabled={pending}>{pending ? "Saving" : "Save"}</button>
    </form>
  );
}

export function SignForm({ name }: { name: string }) {
  const { msg, pending, submit } = useSubmit(signAgreementAction, "Signed. Thank you.");
  return (
    <form onSubmit={submit} className="m-card" style={{ gap: 14 }}>
      <h2>Agreement</h2>
      <p className="m-note">Read it, then sign by typing your full name. If you want to ask something first, write to the studio.</p>
      <div className="m-agree" tabIndex={0} role="region" aria-label="Agreement text">
        {AGREEMENT.map((c) => <div key={c.title}><h4>{c.title}</h4><div>{c.text}</div></div>)}
      </div>
      <label className="m-chk"><input type="checkbox" name="accept" /> <span>I have read and I accept the agreement.</span></label>
      <Field label="Type your full name to sign"><input name="typedName" autoComplete="name" placeholder={name} maxLength={80} /></Field>
      <Msg m={msg} />
      <button className="m-btn" disabled={pending}>{pending ? "Signing" : "Sign the agreement"}</button>
    </form>
  );
}

export function BankForm({ holder }: { holder: string }) {
  const { msg, pending, submit } = useSubmit(saveBankAction, "Saved. We show only the last four digits from now on.");
  return (
    <form onSubmit={submit} className="m-card" style={{ gap: 14 }}>
      <h2>Bank and ID</h2>
      <p className="m-note">So we can pay you. Only the studio sees this, and the full number is shown to them only when they give a reason that is logged.</p>
      <Field label="Account holder name"><input name="holder" defaultValue={holder} autoComplete="off" maxLength={80} /></Field>
      <div className="m-two"><Field label="Account number"><input name="account" inputMode="numeric" autoComplete="off" maxLength={24} /></Field><Field label="IFSC"><input name="ifsc" autoComplete="off" maxLength={11} style={{ textTransform: "uppercase" }} /></Field></div>
      <Field label="PAN"><input name="pan" autoComplete="off" maxLength={10} style={{ textTransform: "uppercase" }} /></Field>
      <Msg m={msg} />
      <button className="m-btn" disabled={pending}>{pending ? "Saving" : "Save bank details"}</button>
    </form>
  );
}

export function MoodAnswer({ shootId, v }: { shootId: string; v: number }) {
  const [note, setNote] = useState("");
  const [ask, setAsk] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const send = (answer: "approved" | "change") => start(async () => {
    const r = await answerMoodAction(shootId, v, answer, note);
    if (r.ok) router.refresh(); else setMsg({ ok: false, text: r.error });
  });
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {ask && <Field label="What would you like changed?"><textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} /></Field>}
      <p className="m-err" role="alert">{msg?.text ?? ""}</p>
      {!ask ? (
        <div className="m-two"><button className="m-btn" disabled={pending} onClick={() => send("approved")}>I approve</button><button className="m-btn line" style={{ background: "transparent", color: "#0A0A0A", border: "1.5px solid #6b6b6b" }} onClick={() => setAsk(true)}>Ask for a change</button></div>
      ) : (
        <div className="m-two"><button className="m-btn" disabled={pending} onClick={() => send("change")}>Send to the studio</button><button className="m-btn" style={{ background: "transparent", color: "#0A0A0A", border: "1.5px solid #6b6b6b" }} onClick={() => setAsk(false)}>Back</button></div>
      )}
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button className="m-btn" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* the code is on screen to copy by hand */ } }}>{done ? "Copied" : label}</button>;
}
