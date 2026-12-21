import { isMuseMember } from "@/lib/roles";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getMuse, type MuseView } from "@/lib/muse";
import type { User } from "@/lib/db";

/** Loads what the dashboard says about this model. Anyone who is not a Circle model goes back to their own home. */
export async function loadMuse(): Promise<{ user: User; v: MuseView } | { user: User; v: null }> {
  const user = await requireUser();
  if (!isMuseMember(user.role)) redirect("/dashboard");
  try {
    const v = await getMuse().view(user);
    return { user, v: v.found ? v : null };
  } catch { return { user, v: null }; }
}
