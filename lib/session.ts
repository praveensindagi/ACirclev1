// Edge-safe: used by middleware.ts, so it must not import fs or bcrypt.
import { SignJWT, jwtVerify } from "jose";

export const COOKIE = "royality_session";

function key() {
  const secret =
    process.env.AUTH_SECRET ||
    (process.env.NODE_ENV === "production" ? "" : "dev-only-secret-change-me-before-deploying");
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function signSession(uid: string, role: string) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(uid)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key());
}

export async function verifySession(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return payload.sub ? { uid: payload.sub, role: String(payload.role) } : null;
  } catch {
    return null;
  }
}
