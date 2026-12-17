"use client";
import { useEffect, useState } from "react";

type Mode = "light" | "dark";
const sun = <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>;
const moon = <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />;

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("light");
  useEffect(() => {
    const saved = localStorage.getItem("royality:theme") as Mode | null;
    setMode(saved ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    localStorage.setItem("royality:theme", m);
    document.documentElement.dataset.theme = m;
  };
  const btn = (m: Mode, label: string, icon: React.ReactNode) => (
    <button type="button" className={"seg" + (mode === m ? " on" : "")} aria-pressed={mode === m} aria-label={`${label} theme`} onClick={() => pick(m)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
    </button>
  );
  return <div className="segs" role="group" aria-label="Theme">{btn("light", "Light", sun)}{btn("dark", "Night", moon)}</div>;
}
