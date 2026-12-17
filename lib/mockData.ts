// Sample data standing in for your website and admin dashboard.
// Replace by implementing HttpDashboardProvider in lib/provider.ts. Amounts are paise.
import type { Booking, BookingStatus } from "./royalty";

const b = (id: string, date: string, client: string, service: string, rupees: number, code: string | null, status: BookingStatus, clearedMonth: string | null, refundedMonth: string | null = null, clientId = client): Booking => ({
  id, clientId, client, service, date, receivedPaise: rupees * 100, code, status, clearedMonth, refundedMonth, artistAssigned: true,
});

export const BOOKINGS: Booking[] = [
  b("b1", "2026-09-14", "Anu V.", "Bridal", 26000, "RIYA5", "cleared", "2026-09"),
  b("b2", "2026-09-22", "Sneha B.", "Party", 4800, "SANA8", "refunded", "2026-09", "2026-11"),
  b("b3", "2026-10-03", "Priya S.", "Bridal", 28000, "SANA8", "cleared", "2026-10"),
  b("b4", "2026-10-07", "Neha K.", "Party", 4500, "TARA10", "cleared", "2026-10"),
  b("b5", "2026-10-12", "Isha R.", "Photoshoot", 9000, "RIYA5", "cleared", "2026-10"),
  b("b6", "2026-10-15", "Divya P.", "Bridal", 32000, "MEERA8", "cleared", "2026-10"),
  b("b7", "2026-10-19", "Lata M.", "Party", 5000, null, "cleared", "2026-10"),
  b("b8", "2026-10-24", "Pooja T.", "Party", 4000, "TARA10", "refunded", null, "2026-10"),
  b("b9", "2026-11-04", "Rhea D.", "Photoshoot", 8500, "SANA8", "cleared", "2026-11"),
  b("b10", "2026-11-09", "Kiran A.", "Bridal", 30000, "TARA10", "paid_in_full", null),
  b("b11", "2026-11-12", "Tina L.", "Party", 4200, "RIYA5", "cancelled", null),
  b("b12", "2026-11-16", "Mitali G.", "Party", 5200, "MEERA8", "completed", null),
  b("b13", "2026-11-27", "Zoya F.", "Bridal", 35000, "RIYA5", "confirmed", null),
  // Repeat client: Priya booked again within 90 days without a code, so it credits SANA8.
  b("b14", "2026-11-18", "Priya S.", "Party", 6000, null, "cleared", "2026-11", null, "Priya S."),
];

export type Milestone = { label: string; date: string; done: boolean };
export type ApprovalItem = { id: string; kind: "mood_board" | "schedule"; title: string; version: number; due: string; summary: string; details: string[] };
export type Campaign = {
  id: string; name: string; tag: string; status: "Planning" | "In production" | "Live" | "Draft";
  tasksDone: number; tasksTotal: number; launch: string; blurb: string;
  milestones: Milestone[]; items: ApprovalItem[];
  team: { name: string; role: string }[]; deliverables: { title: string; due: string; done: boolean }[];
  activity: { who: string; at: string; text: string }[];
};

export const CAMPAIGNS: Campaign[] = [
  {
    id: "soft-glam", name: "Soft Glam Bridal Campaign", tag: "Wedding season", status: "In production", tasksDone: 3, tasksTotal: 5, launch: "2027-01-05",
    blurb: "Raw makeup with real light. A film and a lookbook led by the Brand Ambassador.",
    milestones: [
      { label: "Concept approved", date: "2026-11-03", done: true }, { label: "Looks and casting locked", date: "2026-11-14", done: true },
      { label: "Reel drafts due", date: "2026-11-28", done: false }, { label: "Shoot day", date: "2026-12-12", done: false }, { label: "Launch", date: "2027-01-05", done: false },
    ],
    items: [
      { id: "sg-mood-v3", kind: "mood_board", title: "Mood board", version: 3, due: "2026-11-24", summary: "Skin natural and luminous. Rose nude lips. Soft window light, long shadows. No heavy contour.", details: ["Palette: ivory, rose nude, bronze, charcoal", "Six looks: dewy, rose nude, bronze, light, skin, lips", "Version 3 softens the contour and adds the bronze look"] },
      { id: "sg-schedule-1212", kind: "schedule", title: "Shoot schedule", version: 1, due: "2026-11-26", summary: "Saturday 12 December. Call time 9:00 AM at the studio in Indiranagar.", details: ["9:00 AM arrive and skin prep", "10:00 AM look 1, dewy bride", "12:30 PM break", "1:30 PM look 2, rose nude", "3:30 PM look 3, bronze evening", "5:30 PM wrap"] },
    ],
    team: [{ name: "Riya Menon", role: "Brand Ambassador" }, { name: "Sana Khan", role: "Model" }, { name: "Meera Iyer", role: "Model" }, { name: "Kavya Rao", role: "Makeup Artist" }],
    deliverables: [{ title: "Mood board approved", due: "2026-11-14", done: true }, { title: "Reel drafts, 4 cuts", due: "2026-11-28", done: false }, { title: "Lookbook, 12 stills", due: "2026-12-20", done: false }, { title: "Launch film, 45 seconds", due: "2027-01-02", done: false }],
    activity: [{ who: "Studio team", at: "2026-11-18", text: "Mood board v3 is ready. We softened the contour and added the bronze look." }, { who: "Riya Menon", at: "2026-11-14", text: "Approved the concept. Please keep the lips close to rose nude." }],
  },
  { id: "eclat", name: "Éclat Events", tag: "Parties and events", status: "Live", tasksDone: 4, tasksTotal: 4, launch: "2026-10-01", blurb: "Fresh. Polished. No other skin.", milestones: [{ label: "Launch", date: "2026-10-01", done: true }], items: [], team: [], deliverables: [], activity: [] },
  { id: "cinema", name: "Cinéma On Set", tag: "On set", status: "Planning", tasksDone: 1, tasksTotal: 6, launch: "2027-02-01", blurb: "Made to hold under the lens.", milestones: [{ label: "Brief", date: "2026-12-01", done: false }], items: [], team: [], deliverables: [], activity: [] },
  { id: "prive", name: "Privé", tag: "Members", status: "Draft", tasksDone: 0, tasksTotal: 3, launch: "2027-03-01", blurb: "The private world of Amour Estilo.", milestones: [], items: [], team: [], deliverables: [], activity: [] },
];

export type ScheduleEvent = { id: string; date: string; time: string; title: string; place: string; kind: "Shoot" | "Event" | "Review" };
export const SCHEDULE: ScheduleEvent[] = [
  { id: "e1", date: "2026-11-28", time: "6:00 PM", title: "Reel drafts due", place: "Upload in the portal", kind: "Review" },
  { id: "e2", date: "2026-12-12", time: "9:00 AM", title: "Cinéma lookbook shoot", place: "Studio, Indiranagar", kind: "Shoot" },
  { id: "e3", date: "2026-12-18", time: "7:00 PM", title: "Bridal showcase", place: "Venue to be confirmed", kind: "Event" },
];
