"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const P = (d: string) => <path d={d} />;
export const MUSE_TABS = [
  { href: "/dashboard", label: "Home", icon: P("M3 11l9-8 9 8v10h-6v-6H9v6H3z") },
  { href: "/earnings", label: "Earnings", icon: P("M3 7h18v12H3zM3 7l3-3h12v3M16 13h2") },
  { href: "/shoots", label: "Shoots", icon: P("M4 8h4l2-3h4l2 3h4v11H4zM12 17a3 3 0 100-6 3 3 0 000 6") },
  { href: "/code", label: "My code", icon: P("M3 12l9-9h9v9l-9 9zM16 8h.01") },
  { href: "/profile", label: "Profile", icon: P("M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-6 8-6s8 2 8 6") },
];
export const CREW_TABS = [MUSE_TABS[0], MUSE_TABS[2], MUSE_TABS[1], MUSE_TABS[4]];
const isOn = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function MuseBottomNav({ crew = false }: { crew?: boolean }) {
  const tabs = crew ? CREW_TABS : MUSE_TABS;
  const path = usePathname();
  return (
    <nav className="m-bnav" aria-label="Circle">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className={isOn(path, t.href) ? "on" : ""} aria-current={isOn(path, t.href) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">{t.icon}</svg>{t.label}
        </Link>
      ))}
    </nav>
  );
}
export function MuseTabs({ crew = false }: { crew?: boolean }) {
  const tabs = crew ? CREW_TABS : MUSE_TABS;
  const path = usePathname();
  return (
    <nav className="m-tabs shell" aria-label="Circle sections">
      {tabs.map((t) => <Link key={t.href} href={t.href} className={"m-tab" + (isOn(path, t.href) ? " on" : "")} aria-current={isOn(path, t.href) ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}
