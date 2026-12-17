"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const I = {
  home: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  earnings: <><path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 7l12-3v3" /><circle cx="16.5" cy="13.5" r="1" /></>,
  campaigns: <><path d="M5 21V4" /><path d="M5 5h12l-2 4 2 4H5" /></>,
  schedule: <><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
};
const TABS = [
  { href: "/dashboard", label: "Home", icon: I.home },
  { href: "/earnings", label: "Earnings", icon: I.earnings },
  { href: "/campaigns", label: "Campaigns", icon: I.campaigns },
  { href: "/schedule", label: "Schedule", icon: I.schedule },
  { href: "/profile", label: "Profile", icon: I.profile },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottomnav" aria-label="Main">
      {TABS.map((t) => {
        const on = path === t.href || path.startsWith(t.href + "/");
        return (
          <Link key={t.href} href={t.href} className="tab" aria-current={on ? "page" : undefined}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
