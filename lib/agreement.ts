// The Circle model agreement. A draft for a lawyer: text in [BRACKETS] is still to be decided by Amour Estilo.
// The fingerprint of the exact text is saved with every signature, so we can prove what was signed.
export const AGREEMENT_VERSION = "5";
export const AGREEMENT: { title: string; text: string }[] = [
  { title: "1. Circle", text: "Circle is an invitation-only programme run by Amour Estilo (“we”) for the models who shoot with us. You join by our written invitation. Your invitation link, your sign-in and your personal promo code are for you alone and must not be shared or transferred." },
  { title: "2. Who can join", text: "You must be 18 or older and able to attend shoots in [CITY OR REGIONS]." },
  { title: "3. Your promo code", text: "You earn 10% of the net amount of each booking made with your personal code once the service is done and fully paid. Bookings you make for yourself do not earn code earnings." },
  { title: "4. Referrals", text: "You earn a flat ₹500 for each eligible person you refer who completes a booking, under the referral rules we give you. We count and confirm referrals." },
  { title: "5. Member benefits", text: "You receive 40% off services for your own bookings and two shoots each membership year [CONFIRM: figures]. A shoot counts when it has taken place. Unused shoots do not carry over [CONFIRM]. Benefits are personal and cannot be resold." },
  { title: "6. Shoots and mood boards", text: "We plan each shoot and share a mood board in your portal. You tell us whether you approve it or want a change. We keep every version and your answers. Rights in the images from our shoots: [CONFIRM: who holds them, for how long and where we may use them]." },
  { title: "7. Your details", text: "You give us your skin tone, measurements, bank details and ID so that we can plan shoots and pay you. We keep them private, show them only to the people at Amour Estilo who need them, and keep a record of who sees your bank number. You keep them up to date." },
  { title: "8. Payouts", text: "We pay by bank transfer on the 10th of the month after the month closes [CONFIRM: day], with a statement of how the amount was worked out. We cannot pay without your bank details and ID. Tax is deducted at source where the law requires it." },
  { title: "9. Your account", text: "You are responsible for keeping your sign-in private and for what is done with your account. Tell us at once if you think someone else has it." },
  { title: "10. Conduct", text: "Fake bookings, self-referrals, posting your code on coupon sites, or anything that harms our name can end your membership and cancel earnings not yet paid." },
  { title: "11. Term and leaving", text: "Membership runs for [12 months] from the day you sign and renews by agreement. Either side may end it with [30] days' written notice. Earnings cleared up to the end date are still paid. We may end it at once for a breach of these terms." },
  { title: "12. Changes", text: "We may change these terms by giving you [30] days' notice by email. A change does not affect earnings already cleared." },
  { title: "13. No guarantee, no employment", text: "Earnings depend on our sales, and we promise no minimum amount. You are an independent person, not our employee, agent or partner." },
  { title: "14. Law and courts", text: "These terms are governed by the laws of India, and the courts at [BENGALURU] have jurisdiction." },
];
export const AGREEMENT_TEXT = AGREEMENT.map((c) => `${c.title}\n${c.text}`).join("\n\n");

// The crew agreement: photographers and makeup artists. Also a draft for a lawyer. Nothing here sets a fee: each fee is written
// on the shoot by the studio and shown to you before the day.
export const CREW_AGREEMENT_VERSION = "2";
export const CREW_AGREEMENT: { title: string; text: string }[] = [
  { title: "1. Circle", text: "Circle is an invitation-only programme run by Amour Estilo (“we”). You join by our written invitation. Your invitation link and your sign-in are for you alone and must not be shared." },
  { title: "2. Shoots", text: "We plan each shoot and put you on it in your portal with the date, place, call time, brief and mood board. You are not obliged to take a shoot. Once you have accepted one, you attend and do the work as briefed [CONFIRM: cancellation and late rules]." },
  { title: "3. Your pay", text: "__PAY__" },
  { title: "4. Costs", text: "[CONFIRM: travel, kit, assistants and other costs, and who pays them.]" },
  { title: "5. Pictures and rights", text: "Rights in the images from our shoots, and whether you may show them in your own portfolio: [CONFIRM: who holds them, for how long and where each side may use them]." },
  { title: "6. Models and the people you meet", text: "You treat the models and our clients with respect, keep their details and unreleased pictures private, and do not contact them for your own work through what you learn on a shoot [CONFIRM]." },
  { title: "7. Your details", text: "You give us your contact details and bank or UPI details so that we can pay you. We keep them private, show them only to the people at Amour Estilo who need them, and keep a record of who sees your bank number." },
  { title: "8. Your account", text: "You are responsible for keeping your sign-in private. Tell us at once if you think someone else has it." },
  { title: "9. Term and leaving", text: "This runs for [12 months] from the day you sign and renews by agreement. Either side may end it with [30] days' written notice. Fees for shoots already done are still paid." },
  { title: "10. No employment", text: "You are an independent professional, not our employee, agent or partner, and we promise no minimum number of shoots." },
  { title: "11. Law and courts", text: "These terms are governed by the laws of India, and the courts at [BENGALURU] have jurisdiction." },
];
const PAY: Record<string, string> = {
  photographer: "You earn 5% of the net sales of each video you shoot for us. Net sales means the amount without GST, after refunds, once the sale has cleared. It applies to your own videos only, not to our other sales. We show each video’s sales and your share in your portal. [CONFIRM: how long after release a video’s sales count]. It is paid by bank transfer or UPI on the payout day [CONFIRM: day] after the month closes, with a statement of how it was worked out. Tax is deducted at source where the law requires [CONFIRM].",
  makeup_artist: "You earn ₹5,000 for every session you do, whatever the size of the booking. It counts as earned when the session is marked as done, and is paid by bank transfer or UPI within [CONFIRM: number] days. We promise no minimum number of sessions. Tax is deducted at source where the law requires [CONFIRM].",
};
function crewFor(role: string) {
  const clauses = CREW_AGREEMENT.map((c) => (c.text === "__PAY__" ? { ...c, text: PAY[role] || PAY.makeup_artist } : c));
  return clauses;
}

/** Brand ambassadors: the model agreement, with the pool clause added and "models" read as "brand ambassadors". */
const POOL_CLAUSE = { title: "", text: "Each month we share [10%] of our net sales (without GST) between our brand ambassadors, in the shares we set and show in your portal. A sale counts once the service is done and fully paid. Models and the crew do not share in the pool. [CONFIRM: how each ambassador’s share is set]." };
const AMBASSADOR: { title: string; text: string }[] = (() => {
  const base = AGREEMENT.map((c) => ({ title: c.title.replace(/^\d+\. /, ""), text: c.text.replace("for the models who shoot with us", "for our brand ambassadors") }));
  const list = [...base.slice(0, 2), { ...POOL_CLAUSE, title: "The pool" }, ...base.slice(2)];
  return list.map((c, i) => ({ title: `${i + 1}. ${c.title}`, text: c.text }));
})();
const AMBASSADOR_TEXT = AMBASSADOR.map((c) => `${c.title}\n${c.text}`).join("\n\n");

export function agreementFor(role: string) {
  if (role === "brand_ambassador") return { version: `${AGREEMENT_VERSION}-ba`, clauses: AMBASSADOR, text: AMBASSADOR_TEXT };
  if (role === "model") return { version: AGREEMENT_VERSION, clauses: AGREEMENT, text: AGREEMENT_TEXT };
  const clauses = crewFor(role);
  return { version: `${CREW_AGREEMENT_VERSION}-${role === "photographer" ? "ph" : "mu"}`, clauses, text: clauses.map((c) => `${c.title}\n${c.text}`).join("\n\n") };
}
