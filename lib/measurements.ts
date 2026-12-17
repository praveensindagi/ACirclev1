// Pure helpers (no fs) so client and server can both use them.
export type Unit = "cm" | "in";
export const FIELDS = [
  { key: "height", label: "Height", min: 100, max: 230, unit: true },
  { key: "bust", label: "Bust", min: 60, max: 160, unit: true },
  { key: "waist", label: "Waist", min: 40, max: 150, unit: true },
  { key: "hips", label: "Hips", min: 60, max: 170, unit: true },
  { key: "shoulder", label: "Shoulder", min: 25, max: 60, unit: true },
  { key: "shoe", label: "Shoe size (UK)", min: 1, max: 14, unit: false },
] as const;
export type FieldKey = (typeof FIELDS)[number]["key"];
export type Measurements = { unit: Unit; updatedAt: string | null } & Record<FieldKey, number | null>;

export const emptyMeasurements = (): Measurements => ({
  unit: "cm", updatedAt: null, height: null, bust: null, waist: null, hips: null, shoulder: null, shoe: null,
});
export const filledCount = (m: Measurements) => FIELDS.filter((f) => m[f.key] !== null).length;
export const isComplete = (m: Measurements) => filledCount(m) === FIELDS.length;
export const cmToIn = (cm: number) => Math.round((cm / 2.54) * 10) / 10;
export const inToCm = (i: number) => Math.round(i * 2.54 * 10) / 10;

/** Parse raw form text in the chosen unit. Empty fields are skipped. Returns values in cm. */
export function parseMeasurements(raw: Partial<Record<FieldKey, string>>, unit: Unit) {
  const values: Partial<Record<FieldKey, number>> = {};
  for (const f of FIELDS) {
    const text = (raw[f.key] ?? "").trim();
    if (!text) continue;
    const n = Number(text);
    if (!Number.isFinite(n)) return { error: `${f.label} must be a number.` };
    const cm = f.unit && unit === "in" ? inToCm(n) : n;
    if (cm < f.min || cm > f.max) {
      const lo = f.unit && unit === "in" ? cmToIn(f.min) : f.min;
      const hi = f.unit && unit === "in" ? cmToIn(f.max) : f.max;
      return { error: `${f.label} should be between ${lo} and ${hi}.` };
    }
    values[f.key] = cm;
  }
  return { values };
}
