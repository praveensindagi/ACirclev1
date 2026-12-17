"use client";
import { useState, useTransition } from "react";
import type { Result } from "@/lib/muse";

function useForm(action: (f: FormData) => Promise<Result>) {
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErr("");
    start(async () => { const r = await action(f); if (r && !r.ok) setErr(r.error); });
  };
  return { err, pending, submit };
}

export function SignForm({ action, name, clauses }: { action: (f: FormData) => Promise<Result>; name: string; clauses: { title: string; text: string }[] }) {
  const { err, pending, submit } = useForm(action);
  return (
    <form onSubmit={submit}>
      <div className="agr" tabIndex={0} role="region" aria-label="Agreement text">{clauses.map((c) => <div key={c.title}><h4>{c.title}</h4><div>{c.text}</div></div>)}</div>
      <label className="chk"><input type="checkbox" name="accept" />I have read the agreement and I accept it.</label>
      <div className="fld"><label htmlFor="tn">Type your full name to sign</label><input id="tn" name="typedName" autoComplete="name" placeholder={name} maxLength={80} /></div>
      <div className="iv-err" role="alert">{err}</div>
      <button className="iv-btn" disabled={pending}>{pending ? "Signing" : "Sign the agreement"}</button>
    </form>
  );
}

const RULES: [string, (p: string) => boolean][] = [
  ["10 characters or more", (p) => p.length >= 10], ["A capital letter", (p) => /[A-Z]/.test(p)], ["A small letter", (p) => /[a-z]/.test(p)],
  ["A number", (p) => /[0-9]/.test(p)], ["A symbol", (p) => /[^A-Za-z0-9]/.test(p)],
];
export function AccountForm({ action }: { action: (f: FormData) => Promise<Result> }) {
  const { err, pending, submit } = useForm(action);
  const [p, setP] = useState(""); const [u, setU] = useState("");
  const good = RULES.every(([, t]) => t(p)) && /^[a-z0-9_]{3,20}$/i.test(u);
  return (
    <form onSubmit={submit}>
      <div className="fld"><label htmlFor="un">Choose a username</label><input id="un" name="username" autoComplete="username" autoCapitalize="none" value={u} onChange={(e) => setU(e.target.value)} maxLength={20} /><small>3 to 20 letters, numbers or underscores. You can sign in with it or with your email.</small></div>
      <div className="fld"><label htmlFor="pw">Choose a password</label><input id="pw" name="password" type="password" autoComplete="new-password" value={p} onChange={(e) => setP(e.target.value)} />
        <ul className="rules">{RULES.map(([l, t]) => <li key={l} className={t(p) ? "ok" : ""}>{l}</li>)}</ul></div>
      <div className="fld"><label htmlFor="cf">Type it again</label><input id="cf" name="confirm" type="password" autoComplete="new-password" /></div>
      <div className="iv-err" role="alert">{err}</div>
      <button className="iv-btn" disabled={pending || !good}>{pending ? "Creating" : "Create my sign-in"}</button>
    </form>
  );
}
