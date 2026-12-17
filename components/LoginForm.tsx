"use client";
import { useState, useTransition } from "react";
import { login } from "@/app/login/actions";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const res = await login(fd); // redirects on success
          if (res?.error) setError(res.error);
        });
      }}
    >
      <label className="field" style={{ marginBottom: 14 }}>
        <span>Email or username</span>
        <input name="email" type="text" autoComplete="username" autoCapitalize="none" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <div className="err" role="alert">{error}</div>
      <button className="btn" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}
