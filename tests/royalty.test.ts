import test from "node:test";
import assert from "node:assert/strict";
import { attributeRepeat, brandNetRevenue, computeMonth, type Booking, type Member } from "../lib/royalty";
import { BOOKINGS } from "../lib/mockData";
import { stateOf, canUndo, type ApprovalRecord } from "../lib/approvals";
import { parseMeasurements } from "../lib/measurements";

const all = attributeRepeat(BOOKINGS);
const brand = (m: string) => brandNetRevenue(all, m);
const mine = (code: string) => all.filter((b) => b.code === code);
const riya: Member = { role: "brand_ambassador", code: "RIYA5", ratePercent: 5, sharePercent: 1 };
const sana: Member = { role: "model", code: "SANA8", ratePercent: 8, reducedRatePercent: 4 };

test("only cleared bookings earn royalty, in whole paise", () => {
  const r = computeMonth({ member: sana, bookings: mine("SANA8"), brandNetRevenuePaise: brand("2026-10"), month: "2026-10" });
  assert.equal(r.ownPaise, 224000); // 8% of Rs 28,000
  assert.ok(Number.isInteger(r.totalPaise));
});
test("brand ambassador gets own-code royalty plus 1% brand share", () => {
  const r = computeMonth({ member: riya, bookings: mine("RIYA5"), brandNetRevenuePaise: brand("2026-10"), month: "2026-10" });
  assert.equal(r.ownPaise, 45000); // 5% of Rs 9,000
  assert.equal(brand("2026-10"), 7850000); // Rs 78,500 cleared that month (the October refund never cleared)
  assert.equal(r.sharePaise, 78500);
  assert.equal(r.totalPaise, 123500);
});
test("cancelled and enquiry bookings earn nothing", () => {
  const r = computeMonth({ member: riya, bookings: mine("RIYA5"), brandNetRevenuePaise: 0, month: "2026-11" });
  assert.equal(r.lines.length, 0);
  assert.equal(r.pendingPaise, 175000); // Zoya F. confirmed, 5% of Rs 35,000
});
test("a refund after payout becomes a negative adjustment next month", () => {
  const sep = computeMonth({ member: sana, bookings: mine("SANA8"), brandNetRevenuePaise: 0, month: "2026-09" });
  assert.equal(sep.ownPaise, 38400); // still paid in September
  const nov = computeMonth({ member: sana, bookings: mine("SANA8"), brandNetRevenuePaise: 0, month: "2026-11" });
  assert.equal(nov.adjustmentPaise, -38400);
});
test("repeat client within 90 days credits the original code", () => {
  const repeat = all.find((b) => b.id === "b14")!;
  assert.equal(repeat.code, "SANA8");
  const nov = computeMonth({ member: sana, bookings: mine("SANA8"), brandNetRevenuePaise: 0, month: "2026-11" });
  assert.ok(nov.lines.some((l) => l.bookingId === "b14" && l.kind === "repeat"));
});
test("repeat credit stops after 90 days", () => {
  const rows: Booking[] = [
    { ...BOOKINGS[2], id: "x1", clientId: "c", code: "SANA8", date: "2026-01-01" },
    { ...BOOKINGS[2], id: "x2", clientId: "c", code: null, date: "2026-05-01" },
  ];
  assert.equal(attributeRepeat(rows)[1].code, null);
});
test("missed content minimum applies the reduced rate", () => {
  const r = computeMonth({ member: sana, bookings: mine("SANA8"), brandNetRevenuePaise: 0, month: "2026-10", contentMet: false });
  assert.equal(r.ownPaise, 112000); // 4% of Rs 28,000
});
test("makeup artist earns a flat amount per cleared booking", () => {
  const artist: Member = { role: "makeup_artist", code: null, ratePercent: null, flatPaise: 60000 };
  const r = computeMonth({ member: artist, bookings: all, brandNetRevenuePaise: 0, month: "2026-10" });
  assert.equal(r.flatPaise, 5 * 60000);
});
test("a member with no bookings earns zero", () => {
  const r = computeMonth({ member: { role: "affiliate", code: "NONE1", ratePercent: 10 }, bookings: [], brandNetRevenuePaise: 0, month: "2026-10" });
  assert.equal(r.totalPaise, 0);
});

const rec = (action: ApprovalRecord["action"], at: string, version = 1): ApprovalRecord => ({ id: at, userId: "u", itemId: "i", action, note: null, version, at });
test("approval state follows the latest record for the current version", () => {
  assert.equal(stateOf([], 1), "pending");
  assert.equal(stateOf([rec("approved", "2026-11-20T10:00:00Z")], 1), "approved");
  assert.equal(stateOf([rec("approved", "2026-11-20T10:00:00Z"), rec("undone", "2026-11-20T10:05:00Z")], 1), "pending");
  assert.equal(stateOf([rec("approved", "2026-11-20T10:00:00Z")], 2), "pending"); // new version needs new approval
});
test("undo is allowed only within the window", () => {
  const r = [rec("approved", "2026-11-20T10:00:00.000Z")];
  assert.equal(canUndo(r, 1, 10, Date.parse("2026-11-20T10:09:00Z")), true);
  assert.equal(canUndo(r, 1, 10, Date.parse("2026-11-20T10:11:00Z")), false);
});
test("measurements are validated and converted to cm", () => {
  assert.deepEqual(parseMeasurements({ height: "65" }, "in"), { values: { height: 165.1 } });
  assert.ok("error" in parseMeasurements({ height: "20" }, "cm"));
  assert.ok("error" in parseMeasurements({ waist: "abc" }, "cm"));
});
