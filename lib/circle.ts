// Circle: invitations, sign-ins and crew. The studio dashboard is the single source of truth.
// Two providers: HTTP (the dashboard's /api/circle routes, bearer MUSE_PORTAL_TOKEN) and an in-memory demo for local work.
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { createUser, getUserByEmail, listUsers, type User } from "./db";
import type { Result } from "./muse";
export type { Result };

export type CircleRole = "model" | "brand_ambassador" | "photographer" | "makeup_artist";
export type InviteStatus = "sent" | "opened" | "agreed" | "signed" | "joined" | "expired" | "declined" | "revoked";
export type InviteInfo = { id: string; name: string; email: string; role: CircleRole; message: string; status: InviteStatus; expiresAt: number; agreedAt: number; signedAt: number };
export type Account = { id: string; email: string; username: string; name: string; role: CircleRole; subjectId: string };

export type CrewShoot = {
  id: string; title: string; date: string; callTime: string; place: string; brief: string; state: string; models: string[];
  callSheet: { time: string; what: string }[]; mood: { v: number; note: string; items: { label: string; url: string }[] } | null; feePaise: number; paid: { at: number; ref: string } | null;
};
export type CrewView = {
  found: boolean; crew?: { id: string; name: string; email: string; role: CircleRole; status: string; agreementAt?: string; profile?: { phone?: string; city?: string; instagram?: string; about?: string }; bank: { holder: string; last4: string } | null };
  shoots?: CrewShoot[]; totals?: { upcomingPaise: number; earnedPaise: number; paidPaise: number };
};

const ok: Result = { ok: true };
const no = (error: string): Result => ({ ok: false, error });
export const SAVE_FAILED = "The studio could not save that. Please try again.";
export const UNREACHABLE = "We could not reach the studio just now. Please try again in a minute.";

function http() {
  const base = (process.env.MUSE_API_URL || process.env.DASHBOARD_API_URL || "").replace(/\/$/, "");
  const token = process.env.MUSE_PORTAL_TOKEN || process.env.DASHBOARD_API_TOKEN || "";
  if (!base || !token) throw new Error("Set MUSE_API_URL and MUSE_PORTAL_TOKEN to use the dashboard.");
  return async <T,>(method: "GET" | "POST", path: string, body?: unknown) => {
    const res = await fetch(base + path, { method, cache: "no-store", headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    return { ok: res.ok, status: res.status, data };
  };
}
export const useDashboard = () => process.env.DASHBOARD_PROVIDER === "http";

export interface Circle {
  invite(token: string): Promise<InviteInfo | null>;
  agree(token: string): Promise<Result>;
  decline(token: string): Promise<Result>;
  sign(token: string, a: { typedName: string; version: string; fingerprint: string }): Promise<Result>;
  createAccount(token: string, a: { username: string; password: string }): Promise<{ ok: true; user: User } | { ok: false; error: string }>;
  login(identifier: string, password: string): Promise<User | null>;
  userById(id: string): Promise<User | null>;
  changePassword(u: User, current: string, next: string): Promise<Result>;
  crew(u: User): Promise<CrewView>;
  saveCrewProfile(u: User, p: { phone: string; city: string; instagram: string; about: string }): Promise<Result>;
  saveCrewBank(u: User, b: { holder: string; upi: string; account: string; ifsc: string }): Promise<Result>;
}

export const toUser = (a: Account): User => ({
  id: a.id, name: a.name, email: a.email, username: a.username, passwordHash: "", role: a.role, status: "active", referralCode: null, ratePercent: null, flatAmount: null,
  mustChangePassword: false, createdAt: "", lastLoginAt: null, subjectId: a.subjectId,
});

// ---------------- the real thing ----------------
class HttpCircle implements Circle {
  private call = http();
  private cache = new Map<string, { at: number; user: User | null }>();
  async invite(token: string) {
    // 404 means the link is not known. Anything else (wrong token, dashboard down) is a connection problem, not a bad link.
    const r = await this.call<{ invite: InviteInfo }>("GET", `/api/circle/invite?token=${encodeURIComponent(token)}`);
    if (r.ok) return r.data.invite;
    if (r.status === 404) return null;
    console.error(`[circle] dashboard answered ${r.status} for the invitation lookup`);
    throw new Error(`dashboard ${r.status}`);
  }
  private async step(token: string, op: string, extra: object = {}): Promise<Result> {
    try { const r = await this.call<{ ok?: boolean }>("POST", "/api/circle/invite", { token, op, ...extra }); return r.ok ? ok : no(r.data.error || SAVE_FAILED); } catch { return no(UNREACHABLE); }
  }
  agree(t: string) { return this.step(t, "agree"); }
  decline(t: string) { return this.step(t, "decline"); }
  sign(t: string, a: { typedName: string; version: string; fingerprint: string }) { return this.step(t, "sign", a); }
  async createAccount(token: string, a: { username: string; password: string }) {
    try {
      const r = await this.call<{ account?: Account }>("POST", "/api/circle/invite", { token, op: "account", ...a });
      return r.ok && r.data.account ? { ok: true as const, user: toUser(r.data.account) } : { ok: false as const, error: r.data.error || SAVE_FAILED };
    } catch { return { ok: false as const, error: UNREACHABLE }; }
  }
  async login(identifier: string, password: string) {
    try { const r = await this.call<{ account?: Account }>("POST", "/api/circle/account", { op: "login", identifier, password }); return r.ok && r.data.account ? toUser(r.data.account) : null; } catch { return null; }
  }
  async userById(id: string) {
    const hit = this.cache.get(id);
    if (hit && Date.now() - hit.at < 30_000) return hit.user;
    try {
      const r = await this.call<{ found: boolean; account?: Account }>("GET", `/api/circle/account?id=${encodeURIComponent(id)}`);
      if (!r.ok) return hit?.user ?? null;
      const user = r.data.found && r.data.account ? toUser(r.data.account) : null;
      this.cache.set(id, { at: Date.now(), user });
      return user;
    } catch { return hit?.user ?? null; }
  }
  async changePassword(u: User, current: string, next: string): Promise<Result> {
    try { const r = await this.call<{ ok?: boolean }>("POST", "/api/circle/account", { op: "setPassword", id: u.id, current, next }); return r.ok ? ok : no(r.data.error || SAVE_FAILED); } catch { return no(UNREACHABLE); }
  }
  async crew(u: User): Promise<CrewView> {
    const r = await this.call<CrewView>("GET", `/api/circle/crew?id=${encodeURIComponent(u.subjectId || "")}`);
    if (!r.ok) throw new Error(`Crew view failed: ${r.status}`);
    return r.data;
  }
  private async crewWrite(u: User, body: object): Promise<Result> {
    try { const r = await this.call<{ ok?: boolean }>("POST", "/api/circle/crew", { id: u.subjectId || "", ...body }); return r.ok ? ok : no(r.data.error || SAVE_FAILED); } catch { return no(UNREACHABLE); }
  }
  saveCrewProfile(u: User, profile: object) { return this.crewWrite(u, { op: "profile", profile }); }
  saveCrewBank(u: User, b: object) { return this.crewWrite(u, { op: "bank", ...b }); }
}

// ---------------- demo, in memory, for local work ----------------
const D = 86_400_000;
type DemoInvite = InviteInfo & { subjectId: string };
const g = globalThis as unknown as { __circleInvites?: Map<string, DemoInvite>; __circleCrew?: Map<string, CrewView> };
const invites = (g.__circleInvites ??= new Map<string, DemoInvite>());
const crews = (g.__circleCrew ??= new Map<string, CrewView>());
function seedDemo() {
  if (invites.size) return;
  const mk = (token: string, name: string, email: string, role: CircleRole, message: string) =>
    invites.set(token, { id: token, name, email, role, message, status: "sent", expiresAt: Date.now() + 7 * D, agreedAt: 0, signedAt: 0, subjectId: "demo-" + role });
  mk("demo-model", "Aanya Rao", "aanya@demo.test", "model", "We loved working with you in June. Come and be part of Circle.");
  mk("demo-photographer", "Dev Malhotra", "dev@demo.test", "photographer", "");
  mk("demo-makeup", "Kavya Rao", "kavya.crew@demo.test", "makeup_artist", "");
}
const live = (i: DemoInvite) => (i.status === "joined" || i.status === "declined" || i.status === "revoked" ? false : Date.now() <= i.expiresAt);
const statusOf = (i: DemoInvite): InviteStatus => (i.status === "joined" || i.status === "declined" || i.status === "revoked" ? i.status : Date.now() > i.expiresAt ? "expired" : i.signedAt ? "signed" : i.agreedAt ? "agreed" : i.status);

const DEMO_SHOOTS: CrewShoot[] = [
  { id: "c1", title: "Winter bridal editorial", date: "2026-12-20", callTime: "8:30 AM", place: "Studio, Indiranagar", brief: "Soft winter light, ivory and champagne, bridal looks with minimal jewellery.", state: "approved", models: ["Anya", "Mira", "Tara"],
    callSheet: [{ time: "8:30 AM", what: "Arrive, set up" }, { time: "9:30 AM", what: "Look 1, ivory silk" }, { time: "1:00 PM", what: "Look 2, champagne" }], mood: { v: 2, note: "No red lip this time.", items: [{ label: "Look 1, ivory silk", url: "" }, { label: "Glass skin", url: "" }] }, feePaise: 1500000, paid: null },
  { id: "c0", title: "Monsoon lookbook", date: "2026-10-04", callTime: "9:00 AM", place: "Studio, Indiranagar", brief: "", state: "delivered", models: ["Anya", "Mira"], callSheet: [], mood: null, feePaise: 1200000, paid: { at: Date.parse("2026-10-18"), ref: "UTR 4410" } },
];

class DemoCircle implements Circle {
  constructor() { seedDemo(); }
  private find(t: string) { return invites.get(t) ?? null; }
  async invite(t: string) { const i = this.find(t); if (!i) return null; if (live(i) && i.status === "sent") i.status = "opened"; const { subjectId: _s, ...rest } = i; return { ...rest, status: statusOf(i) }; }
  async agree(t: string) { const i = this.find(t); if (!i || !live(i) || i.signedAt) return no("This invitation can no longer be used."); i.agreedAt ||= Date.now(); return ok; }
  async decline(t: string) { const i = this.find(t); if (!i || !live(i)) return no("This invitation can no longer be used."); i.status = "declined"; return ok; }
  async sign(t: string, a: { typedName: string }) { const i = this.find(t); if (!i || !live(i) || !i.agreedAt) return no("Read how it works and agree first."); if (a.typedName.length < 2) return no("Type your full name to sign."); i.signedAt = Date.now(); return ok; }
  async createAccount(t: string, a: { username: string; password: string }) {
    const i = this.find(t);
    if (!i || !live(i) || !i.signedAt) return { ok: false as const, error: "Sign the agreement first." };
    const u = a.username.trim().toLowerCase();
    if ((await listUsers()).some((x) => x.username === u)) return { ok: false as const, error: "That username is taken." };
    if (await getUserByEmail(i.email)) return { ok: false as const, error: "This email already has a sign-in." };
    const user = await createUser({ name: i.name, email: i.email, role: i.role, password: a.password, ratePercent: null, flatAmount: null, mustChangePassword: false, username: u, subjectId: i.subjectId });
    i.status = "joined";
    return { ok: true as const, user: user as User };
  }
  async login(identifier: string, password: string) {
    const id = identifier.trim().toLowerCase();
    const u = (await listUsers()).find((x) => x.email === id || x.username === id);
    if (!u || u.status !== "active") return null;
    const full = await getUserByEmail(u.email);
    return full && (await bcrypt.compare(password, full.passwordHash)) ? full : null;
  }
  async userById() { return null; }
  async changePassword() { return no("Not used in demo."); }
  async crew(u: User): Promise<CrewView> {
    let v = crews.get(u.id);
    if (!v) { v = { found: true, crew: { id: u.id, name: u.name, email: u.email, role: u.role as CircleRole, status: "active", agreementAt: new Date().toISOString(), profile: {}, bank: null }, shoots: DEMO_SHOOTS }; crews.set(u.id, v); }
    const s = v.shoots ?? [];
    const sum = (f: (x: CrewShoot) => boolean) => s.filter(f).reduce((a, x) => a + x.feePaise, 0);
    return { ...v, totals: { upcomingPaise: sum((x) => !["shot", "delivered"].includes(x.state)), earnedPaise: sum((x) => ["shot", "delivered"].includes(x.state) && !x.paid), paidPaise: sum((x) => !!x.paid) } };
  }
  async saveCrewProfile(u: User, p: { phone: string; city: string; instagram: string; about: string }) { await this.crew(u); crews.get(u.id)!.crew!.profile = p; return ok; }
  async saveCrewBank(u: User, b: { holder: string; upi: string; account: string }) { await this.crew(u); crews.get(u.id)!.crew!.bank = { holder: b.holder, last4: (b.account || b.upi).slice(-4) }; return ok; }
}

export function getCircle(): Circle { return useDashboard() ? new HttpCircle() : new DemoCircle(); }

/** For pages: the invitation, null when the link is not known, or "down" when the studio could not be reached. */
export async function loadInvite(token: string): Promise<InviteInfo | null | "down"> {
  try { return await getCircle().invite(token); } catch (e) { console.error("[circle] invitation lookup failed:", (e as Error).message); return "down"; }
}
