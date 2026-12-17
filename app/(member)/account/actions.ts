"use server";
import bcrypt from "bcryptjs";
import { requireUser } from "@/lib/auth";
import { setPassword } from "@/lib/db";
import { getCircle, useDashboard } from "@/lib/circle";

export async function changePassword(formData: FormData): Promise<{ error?: string; ok?: true }> {
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  if (next === current) return { error: "Choose a password different from the current one." };
  if (useDashboard()) {
    const r = await getCircle().changePassword(user, current, next);
    return r.ok ? { ok: true } : { error: r.error };
  }
  if (!(await bcrypt.compare(current, user.passwordHash))) return { error: "Your current password is incorrect." };
  if (next.length < 8) return { error: "Use at least 8 characters." };
  await setPassword(user.id, next, false);
  return { ok: true };
}
