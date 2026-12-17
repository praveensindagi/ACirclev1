"use client";
import { useState, useTransition } from "react";
import { saveMeasurementsAction, type MeasureResult } from "@/app/(member)/actions";
import { FIELDS, cmToIn, filledCount, inToCm, type FieldKey, type Measurements, type Unit } from "@/lib/measurements";

export default function MeasurementsForm({ initial, onResult, submitLabel = "Save measurements" }: { initial: Measurements; onResult?: (r: MeasureResult) => void; submitLabel?: string }) {
  const [unit, setUnit] = useState<Unit>(initial.unit);
  const show = (cm: number | null, u: Unit, isLength: boolean) => (cm === null ? "" : String(isLength && u === "in" ? cmToIn(cm) : cm));
  const [vals, setVals] = useState<Record<FieldKey, string>>(() =>
    Object.fromEntries(FIELDS.map((f) => [f.key, show(initial[f.key], initial.unit, f.unit)])) as Record<FieldKey, string>,
  );
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const filled = FIELDS.filter((f) => vals[f.key].trim() !== "").length;

  const switchUnit = (u: Unit) => {
    if (u === unit) return;
    setVals((v) => Object.fromEntries(FIELDS.map((f) => {
      const t = v[f.key].trim(); const n = Number(t);
      if (!t || !Number.isFinite(n) || !f.unit) return [f.key, v[f.key]];
      return [f.key, String(u === "in" ? cmToIn(n) : inToCm(n))];
    })) as Record<FieldKey, string>);
    setUnit(u);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("unit", unit);
        start(async () => {
          const r = await saveMeasurementsAction(fd);
          setError(r.error ?? "");
          setSaved(!r.error);
          onResult?.(r);
        });
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span className="label">{filled} of {FIELDS.length} filled</span>
        <div className="segs" role="group" aria-label="Units">
          {(["cm", "in"] as Unit[]).map((u) => (
            <button key={u} type="button" className={"seg text" + (unit === u ? " on" : "")} aria-pressed={unit === u} onClick={() => switchUnit(u)}>{u}</button>
          ))}
        </div>
      </div>
      <div className="progress" aria-hidden="true"><i style={{ width: `${(filled / FIELDS.length) * 100}%` }} /></div>
      <div className="mgrid">
        {FIELDS.map((f) => (
          <label key={f.key} className="field" style={{ flex: "none" }}>
            <span>{f.label}</span>
            <span className="inwrap">
              <input name={f.key} inputMode="decimal" autoComplete="off" value={vals[f.key]} placeholder="e.g. 86"
                onChange={(e) => { setVals({ ...vals, [f.key]: e.target.value }); setSaved(false); }} />
              {f.unit && <span className="label unit">{unit}</span>}
            </span>
          </label>
        ))}
      </div>
      <div className="err" role="alert">{error}</div>
      {saved && !error && <p className="ok" style={{ margin: "0 0 8px" }}>Saved. You can finish the rest later.</p>}
      <button className="btn" disabled={pending}>{pending ? "Saving" : submitLabel}</button>
    </form>
  );
}
