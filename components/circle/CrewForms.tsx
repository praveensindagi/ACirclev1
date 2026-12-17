"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveCrewBankAction, saveCrewProfileAction } from "@/app/(member)/crew-actions";
import type { Result } from "@/lib/circle";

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

export function CrewProfileForm({ p }: { p: { phone?: string; city?: string; instagram?: string; about?: string } }) {
  const { msg, pending, submit } = useSubmit(saveCrewProfileAction, "Saved.");
  return (
    <form onSubmit={submit} className="m-card" style={{ gap: 16 }}>
      <h2>Your details</h2>
      <Field label="Phone"><input name="phone" inputMode="tel" autoComplete="tel" defaultValue={p.phone ?? ""} maxLength={20} /></Field>
      <Field label="City"><input name="city" autoComplete="address-level2" defaultValue={p.city ?? ""} maxLength={60} /></Field>
      <Field label="Instagram"><input name="instagram" autoCapitalize="none" defaultValue={p.instagram ?? ""} maxLength={60} /></Field>
      <Field label="About your work"><textarea name="about" defaultValue={p.about ?? ""} maxLength={400} /></Field>
      <Msg m={msg} />
      <button className="m-btn" disabled={pending}>{pending ? "Saving" : "Save"}</button>
    </form>
  );
}

export function CrewBankForm({ holder }: { holder: string }) {
  const { msg, pending, submit } = useSubmit(saveCrewBankAction, "Saved. We show only the last four digits from now on.");
  return (
    <form onSubmit={submit} className="m-card" style={{ gap: 14 }}>
      <h2>How we pay you</h2>
      <p className="m-note">Add a UPI id, or the bank account number and IFSC. Only the studio sees this, and the full number is shown to them only with a logged reason.</p>
      <Field label="Name on the account"><input name="holder" defaultValue={holder} autoComplete="off" maxLength={80} /></Field>
      <Field label="UPI id"><input name="upi" autoCapitalize="none" autoComplete="off" maxLength={80} placeholder="name@bank" /></Field>
      <div className="m-two"><Field label="Account number"><input name="account" inputMode="numeric" autoComplete="off" maxLength={24} /></Field><Field label="IFSC"><input name="ifsc" autoComplete="off" maxLength={11} style={{ textTransform: "uppercase" }} /></Field></div>
      <Msg m={msg} />
      <button className="m-btn" disabled={pending}>{pending ? "Saving" : "Save"}</button>
    </form>
  );
}
