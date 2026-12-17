# Royality

Royalty portal for Amour Estilo. The admin adds members, and each member signs in to their own dashboard.

## What works now
- Sign in with email and password (httpOnly cookie, 7-day session, 5 failed attempts lock an email for 10 minutes)
- **Continue with Google**: invite-only. The Google email must already have been added by the admin
- **Demo mode**: skip sign-in while testing locally (see below)
- **Admin** (`/admin`): add members, see the member list, suspend or reactivate, reset a password
- **Member dashboard** (`/dashboard`): a different view per category (Brand Ambassador, Model, Affiliate, Makeup Artist)
- **Account** (`/account`): change password. New members must change the temporary one
- Route protection in `middleware.ts`, and every page and action re-checks the user on the server

## Member app (working logic)
- **Home:** work only (ongoing project, previews, campaigns). **Earnings:** read-only royalties with the full calculation and payout history.
- **Campaigns and approvals:** approve with a confirmation step, request changes with a note, undo for 10 minutes, full history. A member can only act on items in her own campaigns (checked on the server).
- **Measurements:** form in cm or inches that saves partial progress. A pop-up appears on arrival and returns every 5 minutes until all six fields are filled. It never interrupts typing, never shows in a hidden tab, and a banner stays visible. Change the rhythm in `lib/config.ts`.
- **Royalty engine** (`lib/royalty.ts`): integer paise, cleared bookings only, refunds after payout become next-month adjustments, 90-day repeat clients, reduced rate if content minimum is missed, brand-wide share. `npm test` runs 12 tests.
- **Data provider** (`lib/provider.ts`): the app reads bookings, campaigns and schedule through one interface. It uses sample data today. Implement `HttpDashboardProvider` against your dashboard and set `DASHBOARD_PROVIDER=http`; nothing else changes.
- Light and night themes with a switch in Profile. Bottom navigation on phones.

### Try it with demo data
```bash
npm run seed:demo      # adds Riya, Sana, Meera, Tara, Kavya. Password: Demo-pass-123
npm run dev            # then use the Demo mode buttons on /login (ALLOW_LOGIN_SKIP=true)
```

Agreement signing, ID upload and payouts are **not built yet**. Use `PROMPT_ADMIN_INTEGRATION.md` for those.

## Run it
```bash
npm install
cp .env.example .env.local     # then set AUTH_SECRET: openssl rand -base64 32
npm run dev                    # http://localhost:3000
```
First sign-in: the `
## Google sign-in
1. In Google Cloud Console, open APIs & Services, then Credentials, then Create credentials, then OAuth client ID (Web application).
2. Add this Authorized redirect URI: `http://localhost:3000/api/auth/google/callback` (and your live address when you deploy, for example `https://royality.example.com/api/auth/google/callback`).
3. Put the client ID and secret in `.env.local` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and set `APP_URL` to the same address as the redirect URI without the path.
4. Restart. The "Continue with Google" button appears on its own when both values are set.

Only people the admin has added can sign in. A Google account that was not added sees "not been added yet". Suspended members are refused.

## Skip sign-in (demo mode)
With `ALLOW_LOGIN_SKIP=true` in `.env.local`, the login page shows a "Demo mode" box with one button per role that already has a user. Click one to open the app as that user without a password. This only works while running locally (`npm run dev`). It is switched off automatically in production, so it can never expose real payouts. Remove the line when you no longer want it.

## Invitation codes (how members join)
1. **Admin** → Invite a member: choose the category and the royalty terms (or a flat amount per booking for Makeup Artists). Optionally lock the code to one email address and set how many days it is valid (default 7, up to 30).
2. The page shows the code (like `AE-K7M2P-9XQRT`) and a link **once**. Copy it and send it by WhatsApp or email. Only a hash is stored, so a lost code cannot be shown again: revoke it and make a new one.
3. **Member** opens the link (or goes to `/join` and types the code), enters her name, email and a password. The account is created with the terms the admin set. She cannot change her rate.
4. A code works **once**. Wrong, used, expired and revoked codes all show the same message, so nobody can probe which codes exist. A failed attempt (for example the wrong email on a locked code) does not use up the code. Attempts are rate limited.
5. The admin table shows every invitation as Active, Redeemed, Revoked or Expired, with the last 4 characters, and a Revoke button.

Rules live in `lib/invites.ts` (pure logic) and `lib/db.ts` (`createInvite`, `redeemInvite`). `npm test` covers format, case and dash handling, expiry, revoke, email lock, one-time use and atomic account creation (16 tests in total).

## Add a member
Admin, then "Add a member": name, email, category and royalty rate (or a flat amount per booking for Makeup Artists). Leave the password blank to generate one. Copy the sign-in details from the green box, because the password is shown only once.

## Before you go live
- Data is stored in `data/db.json`. That is fine for local use only. Hosts like Vercel do not keep files, so swap `lib/db.ts` for Postgres or Supabase (the prompt covers this).
- Set a strong `AUTH_SECRET` in production. Set `APP_URL` to your real https address. The app refuses to sign sessions without one.
- Serve over HTTPS so the session cookie is marked secure.

## Structure
```
app/            pages and server actions (login, admin, dashboard, account)
components/     forms and header
lib/db.ts       data layer: the one file to replace with a real database
lib/auth.ts     getCurrentUser, requireUser, requireAdmin
lib/session.ts  signed session token (edge-safe, used by middleware)
lib/roles.ts    role names and labels
```


## Circle (models, photographers, makeup artists)

This portal has **no admin of its own**. Everything is run from the studio dashboard (dashnext): invitations, models, shoots, crew, fees, payouts. The portal only shows each person their own screen.

**How someone joins**
1. In the dashboard, Circle: invitations, the studio invites a person by name, email and role. An email goes out with a personal link: `/invite/<token>`.
2. The link opens a story page: how Amour works, how you earn (models) or how you are paid (crew), perks, the screen made for the role. Nothing is created yet.
3. She ticks three boxes and agrees. Then she reads and signs the agreement (typed name, time and a fingerprint of the exact text are kept). Then she chooses a username and a password. Only then does her account exist, and she lands on her own screen.
4. If she says no thanks, nothing is created and the link stays closed. Links are single use and expire (3, 7 or 14 days, the studio picks).

**Screens by role**: model gets Home, Earnings, Shoots with the mood board, My code, Profile. Photographer and makeup artist get Home, Shoots (brief, call sheet, mood board, fee), Earnings (fees: coming up, earned, paid) and Profile (details, how we pay). Sign-in works with email or username.

**The dashboard is the single source of truth.** This portal never works out money. It reads from `/api/muse/*` and `/api/circle/*` on the dashboard (`lib/muse.ts`, `lib/circle.ts`) and sends back only what the person writes herself: profile, bank, mood board answers, signature, sign-in.

- Local demo: leave `DASHBOARD_PROVIDER` empty. Open `/invite/demo-model`, `/invite/demo-photographer` or `/invite/demo-makeup` to try the whole join flow. Or run `npm run seed:demo` and sign in as `sana@demo.test` (model), `dev@demo.test` (photographer) or `kavya@demo.test` (makeup artist), password `Demo-pass-123`. Demo changes live in memory and reset on restart.
- Live: set `DASHBOARD_PROVIDER=http`, `MUSE_API_URL` and `MUSE_PORTAL_TOKEN` (the same token must be set in the dashboard). Sign-ins are then stored by the dashboard (scrypt hashes), not here. If the dashboard cannot be reached the person sees "We cannot load your page right now", never wrong numbers.
- The agreement texts are in `lib/agreement.ts` (model v4, crew v1). Text in [BRACKETS] is still for Amour Estilo and a lawyer to decide.
