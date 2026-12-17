"use server";
import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { startSession } from "@/lib/auth";
import { getCircle } from "@/lib/circle";
import { agreementFor } from "@/lib/agreement";
import type { Result } from "@/lib/muse";

const clean = (v: FormDataEntryValue | null, max = 200) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const go = (t: string, step = "") => redirect(`/invite/${encodeURIComponent(t)}${step}`);

export async function agreeAction(token: string) {
  const r = await getCircle().agree(token);
  go(token, r.ok ? "/agreement" : "");
}
export async function declineAction(token: string) {
  await getCircle().decline(token);
  go(token);
}

export async function signAction(token: string, f: FormData): Promise<Result> {
  const c = getCircle();
  const inv = await c.invite(token);
  if (!inv) return { ok: false, error: "This link is not valid." };
  if (f.get("accept") !== "on") return { ok: false, error: "Tick the box to say you accept the agreement." };
  const typed = clean(f.get("typedName"), 80);
  if (typed.length < 3) return { ok: false, error: "Type your full name to sign." };
  const ag = agreementFor(inv.role);
  const r = await c.sign(token, { typedName: typed, version: ag.version, fingerprint: createHash("sha256").update(ag.text).digest("hex") });
  if (r.ok) go(token, "/account");
  return r;
}

export async function createAccountAction(token: string, f: FormData): Promise<Result> {
  const password = String(f.get("password") ?? "");
  if (password !== String(f.get("confirm") ?? "")) return { ok: false, error: "The two passwords are not the same." };
  const r = await getCircle().createAccount(token, { username: clean(f.get("username"), 20).toLowerCase(), password });
  if (!r.ok) return r;
  await startSession(r.user);
  redirect("/dashboard");
}
