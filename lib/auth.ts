import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, signSession, verifySession } from "./session";
import { getUserById, type User } from "./db";
import { getCircle, useDashboard } from "./circle";

export async function getCurrentUser(): Promise<User | null> {
  const session = await verifySession(cookies().get(COOKIE)?.value);
  if (!session) return null;
  // With the dashboard connected, accounts live there. Otherwise they are in the local demo store.
  const user = useDashboard() ? await getCircle().userById(session.uid) : await getUserById(session.uid);
  return user && user.status === "active" ? user : null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length }, () => chars[randomInt(chars.length)]).join("");
}

// One place that defines the session cookie, shared by password, Google and demo sign-in.
export async function sessionCookie(user: { id: string; role: string }) {
  return {
    name: COOKIE,
    value: await signSession(user.id, user.role),
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    },
  };
}

export async function startSession(user: { id: string; role: string }) {
  const c = await sessionCookie(user);
  cookies().set(c.name, c.value, c.options);
}

export const homeFor = (_role: string) => "/dashboard";

// Demo mode: lets you open the app without signing in. Never active in production.
export const loginSkipAllowed = () => process.env.ALLOW_LOGIN_SKIP === "true" && process.env.NODE_ENV !== "production";
