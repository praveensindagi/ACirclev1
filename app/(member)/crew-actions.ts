"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getCircle, type Result } from "@/lib/circle";
import { isCrew } from "@/lib/roles";

const text = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
async function crew() { const u = await requireUser(); if (!isCrew(u.role)) throw new Error("Not crew."); return u; }

export async function saveCrewProfileAction(f: FormData): Promise<Result> {
  const u = await crew();
  const phone = text(f, "phone", 20).replace(/[^\d+ ]/g, "");
  if (phone && phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Check the phone number." };
  const r = await getCircle().saveCrewProfile(u, { phone, city: text(f, "city", 60), instagram: text(f, "instagram", 60).replace(/^@/, ""), about: text(f, "about", 400) });
  revalidatePath("/profile");
  return r;
}
export async function saveCrewBankAction(f: FormData): Promise<Result> {
  const u = await crew();
  const holder = text(f, "holder", 80), upi = text(f, "upi", 80), account = text(f, "account", 24).replace(/\s/g, ""), ifsc = text(f, "ifsc", 12).toUpperCase();
  if (holder.length < 2) return { ok: false, error: "Write the name on the account." };
  if (!upi && !(/^\d{9,18}$/.test(account) && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc))) return { ok: false, error: "Add a UPI id, or the account number and IFSC." };
  const r = await getCircle().saveCrewBank(u, { holder, upi, account, ifsc });
  revalidatePath("/profile");
  return r;
}
