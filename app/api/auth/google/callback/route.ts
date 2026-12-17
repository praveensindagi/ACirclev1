export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getUserByEmail, updateUser } from "@/lib/db";
import { homeFor, sessionCookie } from "@/lib/auth";
import { appUrl, googleConfig } from "@/lib/google";

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export async function GET(req: NextRequest) {
  const fail = (e: string) => {
    const r = NextResponse.redirect(new URL(`/login?error=${e}`, appUrl()));
    r.cookies.delete("g_state");
    return r;
  };
  const cfg = googleConfig();
  if (!cfg) return fail("google_off");

  const q = req.nextUrl.searchParams;
  if (q.get("error")) return fail("google_cancelled");
  const code = q.get("code");
  const state = q.get("state");
  const saved = req.cookies.get("g_state")?.value;
  if (!code || !state || !saved || state !== saved) return fail("google_state");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return fail("google_failed");
    const { id_token } = (await tokenRes.json()) as { id_token?: string };
    if (!id_token) return fail("google_failed");

    const { payload } = await jwtVerify(id_token, JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: cfg.clientId,
    });
    if (payload.email_verified !== true || typeof payload.email !== "string") return fail("google_unverified");

    // Invite-only: the admin must have added this email first.
    const user = await getUserByEmail(payload.email);
    if (!user) return fail("not_invited");
    if (user.status !== "active") return fail("suspended");

    await updateUser(user.id, { lastLoginAt: new Date().toISOString() });
    const c = await sessionCookie(user);
    const res = NextResponse.redirect(new URL(homeFor(user.role), appUrl()));
    res.cookies.set(c.name, c.value, c.options);
    res.cookies.delete("g_state");
    return res;
  } catch {
    return fail("google_failed");
  }
}
