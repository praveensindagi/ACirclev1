// Adds demo people for local work. Run: npm run seed:demo      Password for all: Demo-pass-123
// (Circle people are normally invited from the dashboard. This is only for the local demo.)
import { createUser } from "../lib/db";

const people = [
  { name: "Riya Menon", email: "riya@demo.test", role: "brand_ambassador" as const, ratePercent: 5, flatAmount: null, username: "riya" },
  { name: "Sana Khan", email: "sana@demo.test", role: "model" as const, ratePercent: 8, flatAmount: null, username: "sana" },
  { name: "Meera Iyer", email: "meera@demo.test", role: "model" as const, ratePercent: 8, flatAmount: null, username: "meera" },
  { name: "Tara Joshi", email: "tara@demo.test", role: "affiliate" as const, ratePercent: 10, flatAmount: null, username: "tara" },
  { name: "Kavya Rao", email: "kavya@demo.test", role: "makeup_artist" as const, ratePercent: null, flatAmount: null, username: "kavya" },
  { name: "Dev Malhotra", email: "dev@demo.test", role: "photographer" as const, ratePercent: null, flatAmount: null, username: "dev" },
];
(async () => {
  for (const p of people) {
    try { const u = await createUser({ ...p, password: "Demo-pass-123", mustChangePassword: false }); console.log("added", u.email, u.username); }
    catch (e) { console.log("skipped", p.email, (e as Error).message); }
  }
})();
