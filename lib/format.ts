export const inr = (paise: number) => {
  const rupees = paise / 100;
  const whole = Number.isInteger(rupees);
  return (rupees < 0 ? "-" : "") + "₹" + Math.abs(rupees).toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
};
export const monthLabel = (m: string) => new Date(m + "-01T00:00:00").toLocaleString("en-IN", { month: "long", year: "numeric" });
export const dateLabel = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const nextMonth = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
};
