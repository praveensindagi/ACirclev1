// Simple JSON-file store so the project runs with zero setup.
// Replace this file with Postgres/Supabase (see PROMPT_ADMIN_INTEGRATION.md) before going live:
// serverless hosts such as Vercel do not keep files between requests.
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import type { Role } from "./roles";
import { emptyMeasurements, type Measurements } from "./measurements";
import type { ApprovalRecord } from "./approvals";

export type User = {
  id: string;
  name: string;
  email: string;
  username?: string;
  subjectId?: string; // the dashboard record this person is (Circle)
  passwordHash: string;
  role: Role;
  status: "active" | "suspended";
  referralCode: string | null;
  ratePercent: number | null;
  flatAmount: number | null; // rupees per completed booking (Makeup Artist)
  mustChangePassword: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};
export type PublicUser = Omit<User, "passwordHash">;
type Db = { users: User[]; measurements?: Record<string, Measurements>; approvals?: ApprovalRecord[] };

const FILE = path.join(process.cwd(), "data", "db.json");
let chain: Promise<unknown> = Promise.resolve();

function seed(): Db {
  // No built-in admin: people, shoots and money are run from the studio dashboard.
  return { users: [], measurements: {}, approvals: [] };
}

async function save(db: Db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

async function load(): Promise<Db> {
  try {
    const db = JSON.parse(await fs.readFile(FILE, "utf8")) as Db;
    db.measurements ??= {};
    db.approvals ??= [];
    return db;
  } catch {
    const db = seed();
    await save(db);
    return db;
  }
}

// Serialises every read/write so two requests cannot overwrite each other.
function run<T>(fn: (db: Db) => T | Promise<T>, write = false): Promise<T> {
  const next = chain.then(async () => {
    const db = await load();
    const result = await fn(db);
    if (write) await save(db);
    return result;
  });
  chain = next.catch(() => undefined);
  return next;
}

const strip = ({ passwordHash: _p, ...rest }: User): PublicUser => rest;

export const listUsers = () => run((db) => db.users.map(strip));
export const getUserById = (id: string) => run((db) => db.users.find((u) => u.id === id) ?? null);
export const getUserByEmail = (email: string) =>
  run((db) => db.users.find((u) => u.email === email.trim().toLowerCase()) ?? null);

export type NewUser = {
  name: string;
  email: string;
  role: Role;
  password: string;
  ratePercent: number | null;
  flatAmount: number | null;
  mustChangePassword?: boolean;
  username?: string;
  subjectId?: string;
};

async function makeUser(db: Db, input: NewUser): Promise<User> {
  const email = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email === email)) throw new Error("EMAIL_TAKEN");
  const base = input.name.trim().split(/\s+/)[0].replace(/[^a-z]/gi, "").toUpperCase().slice(0, 6) || "AE";
  const suffix = input.ratePercent ? String(Math.round(input.ratePercent)) : "";
  let code = base + suffix;
  for (let i = 2; db.users.some((u) => u.referralCode === code); i++) code = base + suffix + i;
  const user: User = {
    id: randomUUID(), name: input.name.trim(), email, passwordHash: await bcrypt.hash(input.password, 10), role: input.role, status: "active",
    referralCode: input.role === "makeup_artist" ? null : code, ratePercent: input.ratePercent, flatAmount: input.flatAmount,
    mustChangePassword: input.mustChangePassword ?? true, username: input.username, subjectId: input.subjectId, createdAt: new Date().toISOString(), lastLoginAt: null,
  };
  db.users.push(user);
  return user;
}

export const createUser = (input: NewUser) => run(async (db) => strip(await makeUser(db, input)), true);

export const updateUser = (id: string, patch: Partial<User>) =>
  run((db) => {
    const u = db.users.find((x) => x.id === id);
    if (!u) return false;
    Object.assign(u, patch);
    return true;
  }, true);

export const setPassword = async (id: string, password: string, mustChange: boolean) =>
  updateUser(id, { passwordHash: await bcrypt.hash(password, 10), mustChangePassword: mustChange });

export const getMeasurements = (uid: string) => run((db) => db.measurements?.[uid] ?? emptyMeasurements());
export const saveMeasurements = (uid: string, patch: Partial<Measurements>) =>
  run((db) => {
    db.measurements ??= {};
    const next = { ...(db.measurements[uid] ?? emptyMeasurements()), ...patch, updatedAt: new Date().toISOString() };
    db.measurements[uid] = next;
    return next;
  }, true);

export const listApprovals = (uid: string, itemId?: string) =>
  run((db) => (db.approvals ?? []).filter((a) => a.userId === uid && (!itemId || a.itemId === itemId)));
export const addApproval = (rec: Omit<ApprovalRecord, "id" | "at">) =>
  run((db) => {
    db.approvals ??= [];
    const full: ApprovalRecord = { ...rec, id: randomUUID(), at: new Date().toISOString() };
    db.approvals.push(full);
    return full;
  }, true);
