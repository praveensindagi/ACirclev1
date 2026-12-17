// Muse: what a model sees and does. The admin dashboard is the single source of truth for money, shares and shoots.
// This file only (a) describes what the dashboard sends and (b) has two ways to get it: a demo provider for local work,
// and an HTTP provider that talks to the dashboard's /api/muse routes. The portal never works out earnings itself.
import type { User } from "./db";
type Who = Pick<User, "id" | "name" | "email" | "referralCode">;

export type MuseLine = {
  pool: number; promo: number; referral: number; total: number; processing: number; processingPool: number; processingPromo: number;
  promoBookings: number; promoNet: number; referrals: number; days: { date: string; pool: number }[];
};
export type MuseMonth = {
  month: string; closed: boolean; status: "open" | "closed" | "paid"; payDate: string; net: number; pool: number; shareBp: number; split: "set" | "equal";
  days: { date: string; net: number }[]; line: MuseLine; paid: { ref: string; at: number } | null;
};
export type MuseShoot = {
  id: string; title: string; date: string; callTime: string; place: string; brief: string; state: "draft" | "published" | "approved" | "shot" | "delivered";
  models: number; called: string[]; mood: { v: number; at: number; note: string; items: { label: string; url: string }[]; previous: number } | null;
  answer: { v: number; answer: "approved" | "change"; note: string; at: number } | null; needsAnswer: boolean; mySlot: { time: string; what: string } | null;
};
export type MuseProfile = {
  fullName?: string; dob?: string; skinTone?: number; undertone?: string; notes?: string;
  measurements?: { height?: number | string; bust?: number | string; waist?: number | string; hips?: number | string; dress?: string; shoe?: number | string };
};
export type MuseView = {
  found: boolean;
  model?: { id: string; name: string; code: string; status: string; fromMonth: string; agreementAt: string; idChecked: boolean };
  profile?: MuseProfile; bank?: { holder: string; last4: string; ifsc: string } | null;
  checklist?: Record<"details" | "look" | "measurements" | "agreement" | "id" | "bank", boolean>;
  config?: { poolBp: number; split: "set" | "equal"; payoutDay: number; discountPct: number; shootsPerYear: number; promoBp: number; referralPaise: number };
  shootsLeft?: number; months?: MuseMonth[]; shoots?: MuseShoot[]; serverTime?: number;
};

export type ProfileInput = { fullName: string; dob: string; skinTone: number; undertone: string; notes: string; measurements: { height: string; bust: string; waist: string; hips: string; dress: string; shoe: string } };
export type BankInput = { holder: string; account: string; ifsc: string; pan: string };
export type Result = { ok: true } | { ok: false; error: string };

export interface MuseProvider {
  view(u: Who): Promise<MuseView>;
  join(u: Who): Promise<void>;
  saveProfile(u: Who, p: ProfileInput): Promise<Result>;
  sign(u: Who, a: { version: string; typedName: string; fingerprint: string; ip: string; agent: string }): Promise<Result>;
  saveBank(u: Who, b: BankInput): Promise<Result>;
  answer(u: Who, a: { shootId: string; v: number; answer: "approved" | "change"; note: string }): Promise<Result>;
}

// ---------------- the real thing: the dashboard's API ----------------
class HttpMuse implements MuseProvider {
  constructor(private base: string, private token: string) {}
  private async call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
    const res = await fetch(this.base + path, {
      method, cache: "no-store", headers: { authorization: `Bearer ${this.token}`, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    return { ok: res.ok, status: res.status, data };
  }
  private async write(path: string, body: unknown): Promise<Result> {
    try {
      const r = await this.call<{ ok?: boolean }>("POST", path, body);
      return r.ok ? { ok: true } : { ok: false, error: r.data.error || "The studio could not save that. Please try again." };
    } catch { return { ok: false, error: "We could not reach the studio just now. Please try again in a minute." }; }
  }
  async view(u: Who) {
    const r = await this.call<MuseView>("GET", `/api/muse/member?email=${encodeURIComponent(u.email)}`);
    if (!r.ok) throw new Error(`Muse view failed: ${r.status}`);
    return r.data;
  }
  async join(u: Who) { await this.write("/api/muse/member", { email: u.email, op: "join", name: u.name }); }
  saveProfile(u: Who, profile: ProfileInput) { return this.write("/api/muse/member", { email: u.email, op: "profile", profile }); }
  sign(u: Who, a: { version: string; typedName: string; fingerprint: string; ip: string; agent: string }) { return this.write("/api/muse/member", { email: u.email, op: "sign", ...a }); }
  saveBank(u: Who, b: BankInput) { return this.write("/api/muse/member", { email: u.email, op: "bank", ...b }); }
  answer(u: Who, a: { shootId: string; v: number; answer: "approved" | "change"; note: string }) { return this.write("/api/muse/answer", { email: u.email, ...a }); }
}

// ---------------- demo data for local work (the numbers in the Muse design) ----------------
const D = 86_400_000;
const line = (o: Partial<MuseLine>): MuseLine => ({ pool: 0, promo: 0, referral: 0, total: 0, processing: 0, processingPool: 0, processingPromo: 0, promoBookings: 0, promoNet: 0, referrals: 0, days: [], ...o });
function demo(u: Who) {
  const dec = line({
    pool: 380000, promo: 120000, referral: 50000, total: 550000, processing: 245000, processingPool: 215000, processingPromo: 30000, promoBookings: 4, promoNet: 1200000, referrals: 1,
    days: [["2026-12-02", 53000], ["2026-12-04", 106000], ["2026-12-07", 53000], ["2026-12-09", 96000], ["2026-12-11", 72000]].map(([date, pool]) => ({ date: date as string, pool: pool as number })),
  });
  const past = (month: string, total: number, pool: number, promo: number, referral: number): MuseMonth => ({
    month, closed: true, status: "paid", payDate: "", net: pool * 10, pool, shareBp: 2500, split: "set", days: [],
    line: line({ pool: Math.round(pool * 0.25), promo, referral, total, promoBookings: 3, referrals: referral ? 1 : 0 }), paid: { ref: "UTR " + (5000 + Number(month.slice(5))), at: Date.parse(month + "-28") + 12 * D },
  });
  const months: MuseMonth[] = ([
    { month: "2026-12", closed: false, status: "open" as const, payDate: "2027-01-10", net: 15200000, pool: 1520000, shareBp: 2500, split: "set",
      days: [["2026-12-02", 2120000], ["2026-12-04", 4240000], ["2026-12-07", 2120000], ["2026-12-09", 3840000], ["2026-12-11", 2880000]].map(([date, net]) => ({ date: date as string, net: net as number })), line: dec, paid: null },
    { ...past("2026-11", 1345000, 4200000, 245000, 50000), line: line({ pool: 1050000, promo: 245000, referral: 50000, total: 1345000, promoBookings: 5, referrals: 1 }), payDate: "2026-12-10" },
    past("2026-10", 1080000, 3400000, 200000, 0), past("2026-09", 770000, 2400000, 170000, 0), past("2026-08", 820000, 2600000, 170000, 0), past("2026-07", 640000, 2000000, 140000, 0),
  ] as MuseMonth[]).map((m): MuseMonth => ({ ...m, payDate: m.payDate || `${m.month === "2026-12" ? "2027-01" : m.month.slice(0, 4) + "-" + String(Number(m.month.slice(5)) + 1).padStart(2, "0")}-10` }));
  return {
    found: true,
    model: { id: u.id, name: u.name, code: u.referralCode || "ANYA40", status: "active", fromMonth: "2026-07", agreementAt: "2026-06-07T06:00:00Z", idChecked: true },
    profile: { fullName: u.name, dob: "1999-03-14", skinTone: 5, undertone: "warm", notes: "", measurements: { height: 170, bust: 86, waist: 64, hips: 92, dress: "S", shoe: 6 } } as MuseProfile,
    bank: null as MuseView["bank"],
    config: { poolBp: 1000, split: "set" as const, payoutDay: 10, discountPct: 40, shootsPerYear: 2, promoBp: 1000, referralPaise: 50000 },
    shootsLeft: 1, months,
    shoots: [{
      id: "s1", title: "Winter bridal editorial", date: "2026-12-20", callTime: "8:30 AM", place: "Studio, Indiranagar", brief: "Soft winter light, ivory and champagne, bridal looks with minimal jewellery.",
      state: "published", models: 3, called: ["Anya", "Mira", "Tara"], mood: { v: 2, at: Date.now() - 2 * D, note: "No red lip this time.", previous: 1, items: [{ label: "Look 1, ivory silk", url: "" }, { label: "Look 2, champagne", url: "" }, { label: "Hair, low bun", url: "" }, { label: "Makeup, glass skin", url: "" }] },
      answer: null, needsAnswer: true, mySlot: { time: "8:30 AM", what: "Arrive, skin prep" },
    }] as MuseShoot[],
  };
}
type Demo = ReturnType<typeof demo>;
const store = new Map<string, Demo>();
const mem = (u: Who) => { let d = store.get(u.id); if (!d) { d = demo(u); store.set(u.id, d); } return d; };

class DemoMuse implements MuseProvider {
  async view(u: Who): Promise<MuseView> {
    const d = mem(u);
    const p = d.profile, me = p.measurements || {};
    const checklist = {
      details: Boolean(p.fullName && p.dob), look: Boolean(p.skinTone), measurements: ["height", "bust", "waist", "hips", "dress", "shoe"].every((k) => (me as Record<string, unknown>)[k]),
      agreement: Boolean(d.model.agreementAt), id: d.model.idChecked, bank: Boolean(d.bank),
    };
    return { ...d, checklist, serverTime: Date.now() } as MuseView;
  }
  async join() {}
  async saveProfile(u: Who, p: ProfileInput): Promise<Result> {
    const d = mem(u);
    d.profile = { fullName: p.fullName, dob: p.dob, skinTone: p.skinTone, undertone: p.undertone, notes: p.notes, measurements: p.measurements };
    return { ok: true };
  }
  async sign(u: Who, a: { typedName: string }): Promise<Result> { const d = mem(u); if (d.model.agreementAt) return { ok: false, error: "The agreement is already signed." }; d.model.agreementAt = new Date().toISOString(); return { ok: true }; }
  async saveBank(u: Who, b: BankInput): Promise<Result> { mem(u).bank = { holder: b.holder, last4: b.account.slice(-4), ifsc: b.ifsc }; return { ok: true }; }
  async answer(u: Who, a: { shootId: string; v: number; answer: "approved" | "change"; note: string }): Promise<Result> {
    const s = mem(u).shoots.find((x) => x.id === a.shootId);
    if (!s || !s.mood || s.mood.v !== a.v) return { ok: false, error: "The studio has a newer mood board. Please look at that one." };
    s.answer = { v: a.v, answer: a.answer, note: a.note, at: Date.now() }; s.needsAnswer = false; if (a.answer === "approved") s.state = "approved";
    return { ok: true };
  }
}

export function getMuse(): MuseProvider {
  if (process.env.DASHBOARD_PROVIDER === "http") {
    const base = (process.env.MUSE_API_URL || process.env.DASHBOARD_API_URL || "").replace(/\/$/, "");
    const token = process.env.MUSE_PORTAL_TOKEN || process.env.DASHBOARD_API_TOKEN || "";
    if (!base || !token) throw new Error("Set MUSE_API_URL and MUSE_PORTAL_TOKEN to use the dashboard.");
    return new HttpMuse(base, token);
  }
  return new DemoMuse();
}

// ---------------- small helpers for the screens (no money is worked out here) ----------------
export const IST_OFFSET = 5.5 * 3600000;
export const ymOf = (ms: number) => new Date(ms + IST_OFFSET).toISOString().slice(0, 7);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (m: string, short = false) => { const n = MONTHS[Number(m.slice(5, 7)) - 1] ?? m; return short ? n.slice(0, 3) : `${n} ${m.slice(0, 4)}`; };
export const dayName = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
export const longDate = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const pctOf = (bp: number) => `${(bp / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
export const CHECK_LABELS: Record<string, string> = { details: "Personal details", look: "Skin tone", measurements: "Measurements", agreement: "Agreement signed", id: "ID checked by the studio", bank: "Bank account" };
/** The first month that still has money to be paid, the one the next payout is for. */
export const nextPayoutMonth = (months: MuseMonth[]) => [...months].sort((a, b) => (a.month < b.month ? -1 : 1)).find((m) => m.status !== "paid" && m.line.total > 0) ?? null;
