"use server";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { homeFor, loginSkipAllowed, startSession } from "@/lib/auth";
import { getUserByEmail, listUsers, updateUser } from "@/lib/db";
import { getCircle, useDashboard } from "@/lib/circle";

const attempts = new Map<string, { count: number; until: number }>();

// Sign in with email or username. With the dashboard connected the check happens there; otherwise against the local demo store.
export async function login(formData: FormData): Promise<{ error: string }> {
  const who = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const generic = { error: "Email, username or password is incorrect." };

  const a = attempts.get(who);
  if (a && a.until > Date.now()) return { error: "Too many attempts. Try again in a few minutes." };

  let user = null;
  if (who && password) {
    if (useDashboard()) user = await getCircle().login(who, password);
    else {
      const found = who.includes("@") ? await getUserByEmail(who) : (await listUsers()).find((u) => u.username === who);
      const full = found ? await getUserByEmail(found.email) : null;
      user = full && (await bcrypt.compare(password, full.passwordHash)) ? full : null;
    }
  }
  if (!user) {
    const count = (a?.count ?? 0) + 1;
    attempts.set(who, { count, until: count >= 5 ? Date.now() + 10 * 60_000 : 0 });
    return generic;
  }
  if (user.status !== "active") return { error: "This account is paused. Write to the studio." };

  attempts.delete(who);
  if (!useDashboard()) await updateUser(user.id, { lastLoginAt: new Date().toISOString() });
  await startSession(user);
  redirect(homeFor(user.role));
}

// Demo mode only (ALLOW_LOGIN_SKIP=true, never in production): open the app as an existing user.
export async function skipLogin(formData: FormData) {
  if (!loginSkipAllowed()) redirect("/login");
  const role = String(formData.get("role") ?? "");
  const user = (await listUsers()).find((u) => u.role === role && u.status === "active");
  if (!user) redirect("/login?error=no_demo_user");
  await startSession(user);
  redirect(homeFor(user.role));
}
