"use client";
// Shows the measurements pop-up on arrival and brings it back every N minutes
// until every field is filled. Calm by design: it never interrupts typing, never shows
// in a hidden tab, and a slim banner stays visible when the pop-up is snoozed.
import { useCallback, useEffect, useRef, useState } from "react";
import MeasurementsForm from "./MeasurementsForm";
import { FIELDS, filledCount, isComplete, type Measurements } from "@/lib/measurements";

const UNTIL = "royality:meas:until";
const COUNT = "royality:meas:count";

export default function MeasurementsGate({ initial, reminderMinutes, maxPopups }: { initial: Measurements; reminderMinutes: number; maxPopups: number }) {
  const [complete, setComplete] = useState(isComplete(initial));
  const [filled, setFilled] = useState(filledCount(initial));
  const [open, setOpen] = useState(false);
  const [thanks, setThanks] = useState(false);
  const lastActive = useRef(Date.now());
  const openRef = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);

  const setOpenBoth = (v: boolean) => { openRef.current = v; setOpen(v); };
  const tryOpen = useCallback(() => {
    const shown = Number(sessionStorage.getItem(COUNT) || 0);
    if (maxPopups > 0 && shown >= maxPopups) return; // banner only
    sessionStorage.setItem(COUNT, String(shown + 1));
    setOpenBoth(true);
  }, [maxPopups]);
  const snooze = useCallback(() => {
    localStorage.setItem(UNTIL, String(Date.now() + reminderMinutes * 60_000));
    setOpenBoth(false);
  }, [reminderMinutes]);

  useEffect(() => {
    if (complete) return;
    if (Date.now() >= Number(localStorage.getItem(UNTIL) || 0)) tryOpen();
    const touch = () => { lastActive.current = Date.now(); };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => addEventListener(e, touch, { passive: true }));
    const timer = setInterval(() => {
      if (openRef.current || document.visibilityState !== "visible") return;
      if (Date.now() < Number(localStorage.getItem(UNTIL) || 0)) return;
      if (Date.now() - lastActive.current > 2 * 60_000) return; // not actively using the page
      const el = document.activeElement?.tagName;
      if (el === "INPUT" || el === "TEXTAREA" || el === "SELECT") return; // never interrupt typing
      tryOpen();
    }, 15_000);
    return () => { events.forEach((e) => removeEventListener(e, touch)); clearInterval(timer); };
  }, [complete, tryOpen]);

  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector("input")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") snooze(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, snooze]);

  if (complete && !thanks) return null;
  if (complete && thanks) {
    return <div className="banner ok-banner" role="status">Measurements saved. Thank you. <button className="link" onClick={() => setThanks(false)}>Close</button></div>;
  }

  return (
    <>
      {!open && (
        <div className="banner" role="status">
          <span>Measurements needed · {filled} of {FIELDS.length} filled</span>
          <button className="link" onClick={() => setOpenBoth(true)}>Add now</button>
        </div>
      )}
      {open && (
        <div className="scrim" onClick={snooze}>
          <div ref={dialog} className="sheet" role="dialog" aria-modal="true" aria-labelledby="meas-title" onClick={(e) => e.stopPropagation()}>
            <div className="grab" aria-hidden="true" />
            <span className="label" style={{ color: "var(--warn)" }}>Required for your shoots</span>
            <h2 id="meas-title" className="sheet-title">Your measurements</h2>
            <p className="note" style={{ margin: "6px 0 14px" }}>The studio uses these to prepare outfits that fit you on shoot day.</p>
            <MeasurementsForm
              initial={initial}
              onResult={(r) => {
                setFilled(r.filled);
                if (r.complete) { setComplete(true); setThanks(true); setOpenBoth(false); localStorage.removeItem(UNTIL); }
              }}
            />
            <p className="note" style={{ fontSize: 12, margin: "14px 0 0" }}>Seen only by the studio team and used only for outfit fitting. You can edit it any time in Profile.</p>
            <div style={{ textAlign: "center", marginTop: 6 }}>
              <button className="link muted" onClick={snooze}>Remind me in {reminderMinutes} minutes</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
