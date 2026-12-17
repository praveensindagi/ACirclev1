"use client";
import { useState, useTransition } from "react";
import { changePassword } from "@/app/(member)/account/actions";

export default function ChangePasswordForm() {
  const [res, setRes] = useState<{ error?: string; ok?: true } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="card"
      style={{ maxWidth: 420 }}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        start(async () => {
          const r = await changePassword(fd);
          setRes(r);
          if (r.ok) form.reset();
        });
      }}
    >
      <label className="field" style={{ marginBottom: 14 }}><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /></label>
      <label className="field"><span>New password</span><input name="next" type="password" autoComplete="new-password" minLength={8} required /></label>
      <div className="err" role="alert">{res?.error}</div>
      {res?.ok && <p className="ok">Password changed.</p>}
      <button className="btn" disabled={pending}>{pending ? "Saving" : "Change password"}</button>
    </form>
  );
}
