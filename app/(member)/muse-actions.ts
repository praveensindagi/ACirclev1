"use server";
import { isMuseMember } from "@/lib/roles";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getMuse, type Result } from "@/lib/muse";
import { AGREEMENT_TEXT, AGREEMENT_VERSION } from "@/lib/agreement";

const text = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
async function model() { const u = await requireUser(); if (!isMuseMember(u.role)) throw new Error("Not a Muse member."); return u; }
const done = (r: Result) => { revalidatePath("/profile"); revalidatePath("/dashboard"); revalidatePath("/shoots"); revalidatePath("/earnings"); return r; };

export async function saveProfileAction(f: FormData): Promise<Result> {
  const u = await model();
  const num = (k: string, lo: number, hi: number, label: string) => { const v = text(f, k, 8); if (!v) return ""; const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? v : null; };
  const m = { height: num("height", 100, 230, "Height"), bust: num("bust", 50, 160, "Bust"), waist: num("waist", 40, 150, "Waist"), hips: num("hips", 60, 170, "Hips"), shoe: num("shoe", 1, 14, "Shoe") };
  const bad = Object.entries(m).find(([, v]) => v === null);
  if (bad) return { ok: false, error: `Check the ${bad[0]}. It should be a number in cm (shoe in UK size).` };
  const dob = text(f, "dob", 10);
  if (dob && (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Date.parse(dob) > Date.now() - 18 * 365 * 86_400_000)) return { ok: false, error: "Check your date of birth. You must be 18 or older." };
  const r = await getMuse().saveProfile(u, {
    fullName: text(f, "fullName", 80), dob, skinTone: Math.max(0, Math.min(10, Number(text(f, "skinTone", 2)) || 0)), undertone: text(f, "undertone", 10), notes: text(f, "notes", 300),
    measurements: { height: m.height as string, bust: m.bust as string, waist: m.waist as string, hips: m.hips as string, dress: text(f, "dress", 10), shoe: m.shoe as string },
  });
  return done(r);
}

export async function signAgreementAction(f: FormData): Promise<Result> {
  const u = await model();
  const typed = text(f, "typedName", 80);
  if (f.get("accept") !== "on") return { ok: false, error: "Tick the box to say you accept the agreement." };
  if (typed.length < 3) return { ok: false, error: "Type your full name to sign." };
  const h = headers();
  const fingerprint = createHash("sha256").update(AGREEMENT_TEXT).digest("hex");
  return done(await getMuse().sign(u, { version: AGREEMENT_VERSION, typedName: typed, fingerprint, ip: h.get("x-forwarded-for")?.split(",")[0].trim() || "", agent: h.get("user-agent") || "" }));
}

export async function saveBankAction(f: FormData): Promise<Result> {
  const u = await model();
  const account = text(f, "account", 30).replace(/\s/g, ""), ifsc = text(f, "ifsc", 20).toUpperCase(), pan = text(f, "pan", 12).toUpperCase(), holder = text(f, "holder", 80);
  if (holder.length < 3) return { ok: false, error: "Write the account holder name, as on your bank account." };
  if (!/^\d{9,18}$/.test(account)) return { ok: false, error: "The account number should be 9 to 18 digits." };
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) return { ok: false, error: "That IFSC does not look right. It has 11 characters, like HDFC0001234." };
  if (pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) return { ok: false, error: "That PAN does not look right." };
  return done(await getMuse().saveBank(u, { holder, account, ifsc, pan }));
}

export async function answerMoodAction(shootId: string, v: number, answer: "approved" | "change", note: string): Promise<Result> {
  const u = await model();
  if (answer === "change" && note.trim().length < 3) return { ok: false, error: "Tell the studio what you would like changed." };
  return done(await getMuse().answer(u, { shootId, v, answer, note: note.trim().slice(0, 400) }));
}
