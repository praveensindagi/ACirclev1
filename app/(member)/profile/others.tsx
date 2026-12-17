import Link from "next/link";
import MeasurementsForm from "@/components/MeasurementsForm";
import ThemeToggle from "@/components/ThemeToggle";
import { requireUser } from "@/lib/auth";
import { getMeasurements } from "@/lib/db";
import { filledCount, FIELDS } from "@/lib/measurements";
import { ROLES } from "@/lib/roles";

export default async function Profile() {
  const user = await requireUser();
  const m = await getMeasurements(user.id);
  const initials = user.name.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  const done = filledCount(m) === FIELDS.length;
  return (
    <>
      <div className="between" style={{ justifyContent: "flex-start", gap: 16 }}>
        <div className="avatar">{initials}</div>
        <div><h1 style={{ fontSize: 28 }}>{user.name}</h1><div className="label" style={{ marginTop: 6 }}>{ROLES[user.role]}</div></div>
      </div>

      <h2 className="sec">My details</h2>
      <section className="card">
        <div className="between line"><span>Measurements<div className="label">{filledCount(m)} of {FIELDS.length} filled</div></span><span className={"chip " + (done ? "approved" : "pending")}>{done ? "Complete" : "Needed"}</span></div>
        <div className="between line"><span>Agreement<div className="label">Signing arrives in the next release</div></span><span className="chip">Coming soon</span></div>
      </section>

      <h2 className="sec">Measurements</h2>
      <section className="card"><MeasurementsForm initial={m} /></section>

      <h2 className="sec">My terms</h2>
      <section className="card">
        <div className="between line"><span>Royalty</span><span>{user.flatAmount ? `₹${user.flatAmount} per completed booking` : `${user.ratePercent}% on own code`}</span></div>
        {user.referralCode && <div className="between line"><span>Referral code</span><b>{user.referralCode}</b></div>}
      </section>

      <h2 className="sec">Settings</h2>
      <section className="card">
        <div className="between line"><span>Theme</span><ThemeToggle /></div>
        <div className="line"><Link href="/account" className="link">Change password</Link></div>
      </section>
    </>
  );
}
