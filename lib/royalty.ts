// Royalty engine. Pure functions, integer paise, no I/O. See tests/royalty.test.ts.
// In production the dashboard stays the source of truth; use this to verify or to display
// until the dashboard exposes final numbers.
export type BookingStatus = "enquiry" | "confirmed" | "completed" | "paid_in_full" | "cleared" | "cancelled" | "refunded";

export type Booking = {
  id: string;
  clientId: string;
  client: string;
  service: string;
  date: string; // YYYY-MM-DD, date of the booking
  receivedPaise: number; // amount received, net of tax
  status: BookingStatus;
  code: string | null; // referral code used
  clearedMonth: string | null; // YYYY-MM when it became Cleared
  refundedMonth: string | null; // YYYY-MM when it was refunded, if ever
  artistAssigned?: boolean; // demo flag for Makeup Artist payouts
};

export type Member = {
  role: "brand_ambassador" | "model" | "affiliate" | "makeup_artist";
  code: string | null;
  ratePercent: number | null;
  sharePercent?: number | null; // brand-wide share (Brand Ambassador)
  flatPaise?: number | null; // per completed booking (Makeup Artist)
  reducedRatePercent?: number | null; // applies if content minimum was missed
};

export type Line = { bookingId: string; client: string; service: string; receivedPaise: number; ratePercent: number | null; royaltyPaise: number; kind: "own" | "repeat" | "flat" };
export type Adjustment = { bookingId: string; client: string; royaltyPaise: number; reason: string };
export type MonthResult = {
  month: string; lines: Line[]; adjustments: Adjustment[];
  ownPaise: number; sharePaise: number; flatPaise: number; adjustmentPaise: number;
  totalPaise: number; payablePaise: number; carryForwardPaise: number; pendingPaise: number;
};

export const REPEAT_WINDOW_DAYS = 90;
const DAY = 86_400_000;
const OPEN: BookingStatus[] = ["confirmed", "completed", "paid_in_full"];
const pct = (paise: number, p: number) => Math.round((paise * p) / 100);

/** A rebooking by the same client within 90 days of an attributed booking inherits that code. */
export function attributeRepeat(bookings: Booking[]): Booking[] {
  const sorted = [...bookings].sort((a, b) => a.date.localeCompare(b.date));
  const lastCode = new Map<string, { code: string; at: number }>();
  const out = new Map<string, Booking>();
  for (const b of sorted) {
    const at = Date.parse(b.date);
    let code = b.code;
    let repeat = false;
    if (!code) {
      const prev = lastCode.get(b.clientId);
      if (prev && at - prev.at <= REPEAT_WINDOW_DAYS * DAY) { code = prev.code; repeat = true; }
    }
    if (code && !repeat) lastCode.set(b.clientId, { code, at });
    out.set(b.id, { ...b, code, ...(repeat ? { _repeat: true } : {}) } as Booking);
  }
  return bookings.map((b) => out.get(b.id)!);
}

/** Net revenue the whole brand cleared in a month (refunds in the same month cancel out). */
export function brandNetRevenue(all: Booking[], month: string): number {
  return all
    .filter((b) => b.clearedMonth === month && b.status !== "cancelled" && (!b.refundedMonth || b.refundedMonth > month))
    .reduce((s, b) => s + b.receivedPaise, 0);
}

export function computeMonth(input: {
  member: Member; bookings: Booking[]; brandNetRevenuePaise: number; month: string; contentMet?: boolean;
}): MonthResult {
  const { member, bookings, month } = input;
  const contentMet = input.contentMet ?? true;
  const rate = !contentMet && member.reducedRatePercent != null ? member.reducedRatePercent : member.ratePercent;
  const lines: Line[] = [];
  const adjustments: Adjustment[] = [];
  let pendingPaise = 0;

  const mine = bookings.filter((b) =>
    member.role === "makeup_artist" ? !!b.artistAssigned : !!member.code && b.code === member.code,
  );

  for (const b of mine) {
    const isRepeat = !!(b as Booking & { _repeat?: boolean })._repeat;
    if (member.role === "makeup_artist") {
      const flat = member.flatPaise ?? 0;
      if (b.clearedMonth === month && (!b.refundedMonth || b.refundedMonth > month)) lines.push({ bookingId: b.id, client: b.client, service: b.service, receivedPaise: b.receivedPaise, ratePercent: null, royaltyPaise: flat, kind: "flat" });
      if (b.refundedMonth === month && b.clearedMonth && b.clearedMonth < month) adjustments.push({ bookingId: b.id, client: b.client, royaltyPaise: -flat, reason: "Refunded after payout" });
      if (OPEN.includes(b.status)) pendingPaise += flat;
      continue;
    }
    if (rate == null) continue;
    const royalty = pct(b.receivedPaise, rate);
    if (b.clearedMonth === month && b.status !== "cancelled" && (!b.refundedMonth || b.refundedMonth > month)) {
      lines.push({ bookingId: b.id, client: b.client, service: b.service, receivedPaise: b.receivedPaise, ratePercent: rate, royaltyPaise: royalty, kind: isRepeat ? "repeat" : "own" });
    }
    if (b.refundedMonth === month && b.clearedMonth && b.clearedMonth < month) {
      adjustments.push({ bookingId: b.id, client: b.client, royaltyPaise: -pct(b.receivedPaise, member.ratePercent ?? rate), reason: "Refunded after payout" });
    }
    if (OPEN.includes(b.status)) pendingPaise += royalty;
  }

  const ownPaise = lines.filter((l) => l.kind !== "flat").reduce((s, l) => s + l.royaltyPaise, 0);
  const flatPaise = lines.filter((l) => l.kind === "flat").reduce((s, l) => s + l.royaltyPaise, 0);
  const sharePaise = member.sharePercent ? pct(input.brandNetRevenuePaise, member.sharePercent) : 0;
  const adjustmentPaise = adjustments.reduce((s, a) => s + a.royaltyPaise, 0);
  const totalPaise = ownPaise + flatPaise + sharePaise + adjustmentPaise;
  return {
    month, lines, adjustments, ownPaise, sharePaise, flatPaise, adjustmentPaise, totalPaise,
    payablePaise: Math.max(0, totalPaise), carryForwardPaise: Math.min(0, totalPaise), pendingPaise,
  };
}
