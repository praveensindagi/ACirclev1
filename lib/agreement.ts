// The Circle model agreement. A draft for a lawyer: text in [BRACKETS] is still to be decided by Amour Estilo.
// The fingerprint of the exact text is saved with every signature, so we can prove what was signed.
export const AGREEMENT_VERSION = "4";
export const AGREEMENT: { title: string; text: string }[] = [
  { title: "1. Circle", text: "Circle is an invitation-only programme run by Amour Estilo (“we”) for the models who shoot with us. You join by our written invitation. Your invitation link, your sign-in and your personal promo code are for you alone and must not be shared or transferred." },
  { title: "2. Who can join", text: "You must be 18 or older and able to attend shoots in [CITY OR REGIONS]." },
  { title: "3. The model pool", text: "For each month, 10% of our net sales is placed in the model pool. We divide the pool between the models in it using the shares we set, and show you your share in your portal [CONFIRM: set shares, or divided equally]. Net sales means amounts we actually receive for services, without GST, from bookings that are done and fully paid [CONFIRM: after refunds, discounts and gateway fees]. A change to the pool or to shares applies from the next open month. A month we have closed is not changed. A refund after a month has closed reduces the pool of the month in which it is made. You join the pool from the month after you sign." },
  { title: "4. Your promo code", text: "You earn 10% of the net amount of each booking made with your personal code once the service is done and fully paid. Bookings you make for yourself do not earn code earnings." },
  { title: "5. Referrals", text: "You earn a flat ₹500 for each eligible person you refer who completes a booking, under the referral rules we give you. We count and confirm referrals." },
  { title: "6. Member benefits", text: "You receive 40% off services for your own bookings and two shoots each membership year [CONFIRM: figures]. A shoot counts when it has taken place. Unused shoots do not carry over [CONFIRM]. Benefits are personal and cannot be resold." },
  { title: "7. Shoots and mood boards", text: "We plan each shoot and share a mood board in your portal. You tell us whether you approve it or want a change. We keep every version and your answers. Rights in the images from our shoots: [CONFIRM: who holds them, for how long and where we may use them]." },
  { title: "8. Your details", text: "You give us your skin tone, measurements, bank details and ID so that we can plan shoots and pay you. We keep them private, show them only to the people at Amour Estilo who need them, and keep a record of who sees your bank number. You keep them up to date." },
  { title: "9. Payouts", text: "We pay by bank transfer on the 10th of the month after the month closes [CONFIRM: day], with a statement of how the amount was worked out. We cannot pay without your bank details and ID. Tax is deducted at source where the law requires it." },
  { title: "10. Your account", text: "You are responsible for keeping your sign-in private and for what is done with your account. Tell us at once if you think someone else has it." },
  { title: "11. Conduct", text: "Fake bookings, self-referrals, posting your code on coupon sites, or anything that harms our name can end your membership and cancel earnings not yet paid." },
  { title: "12. Term and leaving", text: "Membership runs for [12 months] from the day you sign and renews by agreement. Either side may end it with [30] days' written notice. Earnings cleared up to the end date are still paid. We may end it at once for a breach of these terms." },
  { title: "13. Changes", text: "We may change these terms by giving you [30] days' notice by email. A change does not affect earnings already cleared." },
  { title: "14. No guarantee, no employment", text: "Earnings depend on our sales, and we promise no minimum amount. You are an independent person, not our employee, agent or partner." },
  { title: "15. Law and courts", text: "These terms are governed by the laws of India, and the courts at [BENGALURU] have jurisdiction." },
];
export const AGREEMENT_TEXT = AGREEMENT.map((c) => `${c.title}\n${c.text}`).join("\n\n");

// The crew agreement: photographers and makeup artists. Also a draft for a lawyer. Nothing here sets a fee: each fee is written
// on the shoot by the studio and shown to you before the day.
export const CREW_AGREEMENT_VERSION = "1";
export const CREW_AGREEMENT: { title: string; text: string }[] = [
  { title: "1. Circle", text: "Circle is an invitation-only programme run by Amour Estilo (“we”). You join by our written invitation. Your invitation link and your sign-in are for you alone and must not be shared." },
  { title: "2. Shoots", text: "We plan each shoot and put you on it in your portal with the date, place, call time, brief and mood board. You are not obliged to take a shoot. Once you have accepted one, you attend and do the work as briefed [CONFIRM: cancellation and late rules]." },
  { title: "3. Your fee", text: "The fee for a shoot is written on it by us and shown to you before the day. It is the fee for that shoot only. It is paid by bank transfer or UPI within [CONFIRM: number] days after the shoot is marked as done, with the bank reference shown in your portal. Tax is deducted at source where the law requires it." },
  { title: "4. Costs", text: "[CONFIRM: travel, kit, assistants and other costs, and who pays them.]" },
  { title: "5. Pictures and rights", text: "Rights in the images from our shoots, and whether you may show them in your own portfolio: [CONFIRM: who holds them, for how long and where each side may use them]." },
  { title: "6. Models and the people you meet", text: "You treat the models and our clients with respect, keep their details and unreleased pictures private, and do not contact them for your own work through what you learn on a shoot [CONFIRM]." },
  { title: "7. Your details", text: "You give us your contact details and bank or UPI details so that we can pay you. We keep them private, show them only to the people at Amour Estilo who need them, and keep a record of who sees your bank number." },
  { title: "8. Your account", text: "You are responsible for keeping your sign-in private. Tell us at once if you think someone else has it." },
  { title: "9. Term and leaving", text: "This runs for [12 months] from the day you sign and renews by agreement. Either side may end it with [30] days' written notice. Fees for shoots already done are still paid." },
  { title: "10. No employment", text: "You are an independent professional, not our employee, agent or partner, and we promise no minimum number of shoots." },
  { title: "11. Law and courts", text: "These terms are governed by the laws of India, and the courts at [BENGALURU] have jurisdiction." },
];
export const CREW_AGREEMENT_TEXT = CREW_AGREEMENT.map((c) => `${c.title}\n${c.text}`).join("\n\n");

export function agreementFor(role: string) {
  const crew = role !== "model";
  return { version: crew ? CREW_AGREEMENT_VERSION : AGREEMENT_VERSION, clauses: crew ? CREW_AGREEMENT : AGREEMENT, text: crew ? CREW_AGREEMENT_TEXT : AGREEMENT_TEXT };
}
