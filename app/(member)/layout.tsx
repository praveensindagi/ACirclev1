import { redirect } from "next/navigation";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import MeasurementsGate from "@/components/MeasurementsGate";
import { requireUser } from "@/lib/auth";
import { getMeasurements } from "@/lib/db";
import { isCircle } from "@/lib/roles";
import { CONFIG } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === "admin") redirect("/login");
  // Circle people (models, photographers, makeup artists) get the Circle screens. Each page draws its own frame so the title can differ.
  if (isCircle(user.role)) return <>{children}</>;
  const measurements = await getMeasurements(user.id);
  return (
    <div className="wrap member">
      <Header user={user} />
      {children}
      <MeasurementsGate initial={measurements} reminderMinutes={CONFIG.measurementReminderMinutes} maxPopups={CONFIG.maxMeasurementPopupsPerSession} />
      <BottomNav />
    </div>
  );
}
