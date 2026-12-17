// The portal never talks to your dashboard directly. It goes through this interface.
// Today: MockProvider. Later: implement HttpDashboardProvider against your API or database,
// then switch with DASHBOARD_PROVIDER=http. Nothing else in the app changes.
import type { User } from "./db";
import { attributeRepeat, brandNetRevenue, type Booking, type Member } from "./royalty";
import { BOOKINGS, CAMPAIGNS, SCHEDULE, type Campaign, type ScheduleEvent } from "./mockData";

export interface DashboardProvider {
  /** Bookings that belong to this member (own code, repeat clients, or assigned work). */
  bookingsFor(user: User): Promise<Booking[]>;
  /** Net revenue the whole brand cleared in a month, for the Brand Ambassador share. */
  brandNetRevenue(month: string): Promise<number>;
  campaigns(user: User): Promise<Campaign[]>;
  campaign(user: User, id: string): Promise<Campaign | null>;
  schedule(user: User): Promise<ScheduleEvent[]>;
  months(): Promise<string[]>;
}

export const toMember = (u: User): Member => ({
  role: u.role as Member["role"],
  code: u.referralCode,
  ratePercent: u.ratePercent,
  sharePercent: u.role === "brand_ambassador" ? 1 : null,
  flatPaise: u.flatAmount ? u.flatAmount * 100 : null,
  reducedRatePercent: u.ratePercent ? Math.round(u.ratePercent / 2) : null,
});

class MockProvider implements DashboardProvider {
  private all = attributeRepeat(BOOKINGS);
  async bookingsFor(u: User) {
    if (u.role === "makeup_artist") return this.all.filter((b) => b.artistAssigned);
    return this.all.filter((b) => u.referralCode && b.code === u.referralCode);
  }
  async brandNetRevenue(month: string) { return brandNetRevenue(this.all, month); }
  async campaigns() { return CAMPAIGNS; }
  async campaign(_u: User, id: string) { return CAMPAIGNS.find((c) => c.id === id) ?? null; }
  async schedule() { return SCHEDULE; }
  async months() { return ["2026-09", "2026-10", "2026-11"]; }
}

class HttpDashboardProvider implements DashboardProvider {
  constructor(private base: string, private token: string) {}
  private async get<T>(path: string): Promise<T> {
    const res = await fetch(this.base + path, { headers: { authorization: `Bearer ${this.token}` }, cache: "no-store" });
    if (!res.ok) throw new Error(`Dashboard ${path} failed: ${res.status}`);
    return res.json() as Promise<T>;
  }
  // TODO: agree these endpoints with the dashboard. Every one must filter by the member server-side.
  bookingsFor(u: User) { return this.get<Booking[]>(`/members/${u.id}/bookings`); }
  brandNetRevenue(month: string) { return this.get<{ paise: number }>(`/brand/revenue?month=${month}`).then((r) => r.paise); }
  campaigns(u: User) { return this.get<Campaign[]>(`/members/${u.id}/campaigns`); }
  campaign(u: User, id: string) { return this.get<Campaign | null>(`/members/${u.id}/campaigns/${id}`); }
  schedule(u: User) { return this.get<ScheduleEvent[]>(`/members/${u.id}/schedule`); }
  months() { return this.get<string[]>(`/months`); }
}

export function getProvider(): DashboardProvider {
  if (process.env.DASHBOARD_PROVIDER === "http") {
    return new HttpDashboardProvider(process.env.DASHBOARD_API_URL ?? "", process.env.DASHBOARD_API_TOKEN ?? "");
  }
  return new MockProvider();
}
