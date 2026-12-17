# Prompt: integrate the royalty system into Royality

Paste everything below into your AI coding assistant (Claude Code, Cursor or similar), opened in this repo.

---

You are working in **Royality**, a Next.js 14 (App Router, TypeScript) app for the makeup-service brand **Amour Estilo** (Bengaluru). Read `README.md`, `lib/db.ts`, `lib/auth.ts` and `middleware.ts` first.

## What already exists
- Email and password sign-in, invite-only Google sign-in (`/api/auth/google`), a local-only demo mode that skips sign-in (`ALLOW_LOGIN_SKIP`), a signed httpOnly session cookie and role-based route protection.
- Roles: `admin`, `brand_ambassador`, `model`, `affiliate`, `makeup_artist`.
- Admin page to add members, suspend or reactivate them and reset passwords.
- A placeholder dashboard per role. Data lives in a JSON file behind `lib/db.ts`.

## How the business works
Amour Estilo sells makeup **services** (bridal, party, photoshoot). It pays no salaries. Members earn a **royalty on completed, fully paid bookings** they bring in, paid monthly on the 10th, on a 12-month contract. Earnings can be zero.

| Role | Royalty rule (admin can edit per member) |
|---|---|
| Brand Ambassador (max 1 active) | 5% on own-code bookings, plus 1% of total net booking revenue |
| Model | 8% on own-code bookings |
| Affiliate | 10% on own-code bookings |
| Makeup Artist | Flat amount per completed booking assigned to them |

## Rules to implement exactly
1. A booking earns royalty only at status **Cleared**. Status flow: Enquiry, Confirmed, Completed, Paid in full, Cleared, Cancelled, Refunded. Cancelled or refunded bookings earn nothing.
2. Net revenue is the amount received minus refunds minus tax (tax percentage is a setting).
3. Payouts are generated on the 10th for bookings cleared in the previous calendar month.
4. A refund or cancellation after payout becomes a negative adjustment on the next payout.
5. Rates are locked for the contract term. Any change is logged.
6. Repeat clients: royalty continues on rebookings from the same client for 90 days (configurable).
7. If a member misses the monthly content minimum (default 4 posts and 1 shoot), a reduced rate applies for that month unless the admin overrides.
8. Store money as integer paise. Never use floating point for money.
9. A member can read only their own data. Enforce this on the server in every query, not only in the UI.
10. Every create, edit, delete, attribution change and payout action is written to an append-only audit log (who, when, old value, new value).

## Build in this order. Stop after each step and show me the result.

**Step 1. Real database.** Replace `lib/db.ts` with Postgres (Supabase or Prisma). Keep the same exported function names so the rest of the app keeps working. Add a migration and a seed that creates the admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Add the tables: `users`, `contracts`, `clients`, `services`, `bookings`, `royalty_entries`, `payouts`, `content_logs`, `audit_logs`, `settings`. Turn on row-level security if using Supabase.

**Step 2. Contracts.** Admin sets each member's term (12 months), royalty rule, content minimum and notice period (30 days). Show a contract page to the member and a renewal alert 30 days before the end.

**Step 3. Bookings.** Admin screen to add and edit bookings (date, client, service, amount quoted, amount received, referral code, assigned makeup artist, status). Validate the referral code and attribute the booking to its member. Admin can reassign attribution with a required reason.

**Step 4. Royalty engine.** A pure, unit-tested function that takes cleared bookings, contracts and settings and returns royalty entries. Cover refunds after payout, the 90-day repeat-client rule, the reduced rate and the Brand Ambassador brand-wide share.

**Step 5. Payouts.** Admin payout screen per month: review the batch, approve, mark each payout paid with a transaction reference and optional receipt. Optional minimum payout (for example, under ₹500 rolls over). Members see a line-by-line statement and can download a PDF.

**Step 6. Member dashboards.** Replace the placeholders, one unique view per role:
- Brand Ambassador: own-code royalty, brand-wide share, brand revenue chart, deliverables.
- Model: earnings (earned, pending, paid), own-code bookings, content checklist, free session credits.
- Affiliate: referral code and link, referral funnel, monthly target progress.
- Makeup Artist: assigned bookings calendar with a "mark completed" action, earnings per booking.

**Step 7. Agreement and KYC.** Each member completes an Ambassador Program Agreement:
- Collect full name, date of birth, address and PAN. For Aadhaar collect only the **last 4 digits** and a **masked** copy. Never store the full Aadhaar number or an unmasked copy.
- Store uploaded documents in private storage, encrypted, visible only to that member and admin. Add a consent notice stating the purpose, in line with India's DPDP Act.
- Autofill the agreement from the saved details, let the member draw or type a signature, and record the time, IP address and a SHA-256 fingerprint of the exact text.
- A drawn signature is only a consent record. For legally stronger signing, integrate an Aadhaar eSign or DSC provider (for example Digio or Leegality) behind a `signAgreement()` function, so the provider can be swapped.

**Step 8. Admin overview and alerts.** Cards for net revenue, cleared bookings, royalties due and royalty cost as a percentage of revenue (warn above a limit set in settings). Alerts for contracts ending soon, missed content minimums and unpaid payouts past the 10th.

**Step 9. Email.** Send an invite when the admin adds a member, plus notifications when a booking is cleared and when a payout is paid.

**Step 10. Hardening.** Add tests for the royalty engine and access control, rate limiting on sign-in (move the in-memory limiter to the database or Redis), CSRF-safe actions, and a README section on deployment.

## Standards and style
- Use the existing visual theme: black, charcoal and white, thin uppercase Inter headings, small tracked uppercase labels, square corners, 1px hairline borders, a spaced serif wordmark.
- Name interface parts with Material 3 vocabulary (buttons, cards, chips, tabs, data table, text field, progress indicator).
- Meet WCAG 2.2 AA: 24px minimum targets, visible focus, labels on every field, autocomplete attributes on personal-data fields.
- Currency is INR, shown with Indian digit grouping. Dates are in IST.
- Keep server actions small and validate every input on the server. Do not break password sign-in, Google sign-in or the admin member screen.
- Demo mode must stay disabled in production. Do not add any other way to bypass sign-in.

## Definition of done
- Admin can add a member, record a booking, mark it Cleared, run the monthly payout and see the right amount, matching a hand calculation.
- A refund after payout shows as a deduction on the next payout.
- A member cannot see another member's data (tests prove it).
- Aadhaar is stored only as last 4 digits plus a masked copy.
- Every change appears in the audit log.
