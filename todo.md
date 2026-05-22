# Todo — d/n/b live

Concrete tasks. Check items off as they ship. New work added to the bottom of the relevant section.

---

## Step 1 — Scaffold (DONE)

- [x] Project setup: package.json, tsconfig, next.config, tailwind v4 postcss
- [x] Drizzle config pointed at Neon
- [x] `.env.example` with all keys documented
- [x] Design system in `globals.css` (`@theme` tokens: colors, fonts, motion)
- [x] Root layout with Bricolage Grotesque + JetBrains Mono via `next/font/google`
- [x] DB schema: users + Auth.js tables, events, event_revisions, audit_log, enums
- [x] Drizzle client (`src/lib/db/index.ts`)
- [x] Auth.js v5 config with Resend provider + Drizzle adapter + first-user-admin
- [x] Middleware stub (no-op, ready to enforce in step 2)
- [x] Utility helpers: `cn`, `formatCatalog`, `daysUntil`, `urgencyFromDays`, date formatters
- [x] Components: PulseDot, DaysCountdown, TicketsButton, Header, ConsoleToggle, NextUpCard, EventRow
- [x] Dashboard page with sample data, mobile-first
- [x] Sign-in page (magic link form via server action)
- [x] Check-email confirmation page

---

## Step 2 — DB + Auth wiring (NEXT)

- [ ] `pnpm db:push` against a real Neon instance — verify schema lands cleanly
- [ ] Replace `sample-events.ts` import in `src/app/page.tsx` with a Drizzle query
  - Filter: `deletedAt IS NULL`
  - Order: by status (drafts last), then `startsAt ASC`
  - Limit: 20 upcoming for the dashboard
- [ ] Enable auth gating in `src/middleware.ts` (currently a no-op — see the commented pattern in the file)
- [ ] Pass `session.user` into `<Header />` so the real handle + role renders
- [ ] Add `getCurrentUser()` helper in `src/lib/auth-helpers.ts` (wraps `auth()`, returns typed user or null)
- [ ] Persist `consolePreference` change: server action that updates `users.consolePreference`
- [ ] Wire the `defaultOpen` prop on `<ConsoleToggle />` from `session.user.consolePreference` (resolve `auto` → admin? open : closed)
- [ ] Delete `src/lib/sample-events.ts` once the dashboard reads from DB

---

## Step 3 — Events CRUD

- [ ] `/events/new` route — full-screen channel editor matching the design system
- [ ] Form fields: headliner, subtitle, venue name + address, start datetime, end datetime, ticket URL, notes, status
- [ ] Zod schema in `src/lib/validators/event.ts`
- [ ] Server action `createEvent`:
  - Transaction: lock the table, get max catalogNumber for the year, insert event with year/(max+1)
  - Write initial `event_revisions` row, set `currentRevisionId`
  - Write `audit_log` row (`event_create`)
- [ ] Server action `updateEvent`:
  - Compute diff vs current revision
  - Write new `event_revisions` row, update `events.currentRevisionId` + `updatedAt`
  - Write `audit_log` with before/after
- [ ] Server action `softDeleteEvent` — set `deletedAt`, write audit row
- [ ] `/events/[id]` detail/edit route — same form pre-filled
- [ ] Optimistic UI on edit (use `useOptimistic` from React 19)
- [ ] Live WhatsApp message preview pane in the editor (renders the plain-text version the bot will eventually post)

---

## Step 4 — Admin / history

- [ ] `/history` route, admin-only
- [ ] Audit log table view: filter by user, by event, by action type, by date range
- [ ] Revision list per event with diff view (use `jsondiffpatch` or a custom diff)
- [ ] "Restore this revision" action — creates a new revision matching the chosen one
- [ ] `/trash` route — soft-deleted events, restore button
- [ ] `/members` route — list users, promote/demote, audit-log entry on role change
- [ ] Console panel (the slide-out) — connects to the audit log, paginated, live-updating via Server-Sent Events or polling

---

## Step 5 — Settings

- [ ] `/settings` route
- [ ] Toggle: invite-code-required mode (off by default)
- [ ] Generate invite codes (single-use, 7-day expiry)
- [ ] Personal: change name, update consolePreference (sync with server)
- [ ] Branding: app name, timeline header text (used by the bot in phase 2)
- [ ] WhatsApp section: placeholder for bot pairing instructions (phase 2)

---

## Step 6 — Phase 2 prep (web side)

- [ ] Migration: add `whatsapp_message_id` and `whatsapp_group_jid` columns to `events` and a new `whatsapp_config` table
- [ ] `/api/events` JSON endpoint, secured by a shared `BOT_API_KEY` env
- [ ] `/api/webhooks/whatsapp-dm` endpoint to receive bot-parsed DM submissions
- [ ] Notification badge in the header when there's a pending bot-submitted draft

---

## Phase 2 — WhatsApp bot (separate repo `dnb-live-bot`)

- [ ] Init Node + TypeScript + Baileys repo
- [ ] QR pairing flow, persistent auth state on disk
- [ ] Periodic poll of `/api/events` → render timeline → edit pinned message
- [ ] DM listener: parse with structured LLM call (anthropic SDK), fingerprint, dedupe, post to webhook
- [ ] Reconnect logic with exponential backoff
- [ ] Healthcheck endpoint for the host platform
- [ ] Deploy doc: Fly.io or Hetzner CX11

---

## Known issues / housekeeping

- [ ] Add a `not-found.tsx` and `error.tsx` styled to the design system
- [ ] Favicon + apple-touch-icon (acid green `d/n/b` glyph on `#0a0a0a`)
- [ ] PWA manifest so it's installable on mobile home screens
- [ ] Confirm `pnpm-lock.yaml` is committed once `pnpm install` runs cleanly
- [ ] CI: GitHub Actions to run `pnpm build` + `pnpm lint` on PRs

---

## Decisions parked for later

- Notifications when an event is added (email digest? web push?)
- Calendar integration (.ics export per event?)
- Image attachments on events (lineup posters)
- Past events archive view (currently they just drop off the dashboard)
