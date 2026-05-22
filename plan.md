# Plan — d/n/b live

The full architectural plan and roadmap. Read this before doing anything substantial. Updates land here as decisions get made.

---

## What we're building

A web app for a DnB crew to track upcoming events. Replaces the manual "paste an updated schedule into WhatsApp every few days" workflow.

Phase 2 adds a WhatsApp bot that posts/edits a single pinned timeline message in the group, and accepts new event submissions via DM (with dedup against existing events).

---

## Why it's split into two phases

WhatsApp bots need a long-running process holding a persistent WebSocket session. Vercel serverless functions can't host that. So:

- **Phase 1 (web app):** Vercel + Neon + Resend. Fast to ship, free tier covers us.
- **Phase 2 (bot worker):** Fly.io / Railway / a $5 VPS. Same Neon Postgres. Bot reads events via internal API + writes incoming DMs back via webhook.

When the user migrates off Vercel later, the two services collapse onto one box. Schema stays identical.

---

## Architecture

```
┌─────────────────────┐         ┌─────────────────────┐
│  Web app (Vercel)   │◀───────▶│  Neon Postgres      │
│  Next.js 15 + Auth  │         │  events / revisions │
│  Drizzle + Resend   │         │  audit log / users  │
└─────────────────────┘         └──────────▲──────────┘
                                           │
                                ┌──────────┴──────────┐
                                │ Bot worker (later)  │
                                │ Node + Baileys      │
                                │ WhatsApp session    │
                                └─────────────────────┘
```

Web app and bot worker share the database. Every event change in the app triggers a re-render of the pinned WhatsApp message. Every event submitted via DM gets validated, deduplicated, and inserted by the bot worker.

---

## Tech decisions and rationale

| Decision | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router | Server actions, Vercel-native, RSC for fast TTI |
| Database | Neon Postgres | Serverless driver, scales to zero, Drizzle support, $0 to start |
| ORM | Drizzle | Lighter than Prisma, better cold-start, JSONB ergonomics for revisions |
| Auth | Auth.js v5 + Resend magic links | Zero passwords, zero OAuth dance; "drop your email" UX |
| Styles | Tailwind v4 | CSS-based config (`@theme {}`), no JS overhead, fast |
| Display font | Bricolage Grotesque | Distinctive grotesque, not Inter/Roboto, free via Google Fonts |
| Mono font | JetBrains Mono | Pairs well, has personality, free |
| Validation | Zod | Standard, runs both sides |
| Bot lib (later) | Baileys | Direct WhatsApp Web pairing, supports message edits, supports DMs. WhatsApp Business API is too restrictive (every message needs a template) |

---

## Data model (already implemented in `src/lib/db/schema.ts`)

**Auth.js tables:** `user`, `account`, `session`, `verification_token` (standard adapter shape, plus `role` and `consolePreference` on `user`).

**Domain tables:**

- `event` — catalog year + number (unique together), headliner, venue, times, tickets URL, status, soft-delete via `deletedAt`, points at `current_revision_id`
- `event_revision` — JSONB snapshot per mutation, with `changedBy` and `changeSummary`
- `audit_log` — every action by every user, with before/after JSONB; powers the console feed

Catalog numbers reset yearly: `(catalogYear, catalogNumber)` unique. Display format: `2025-026`.

---

## Roles

Two values: `member` and `admin`.

- First sign-in ever → admin (logic in `src/auth.ts` `events.signIn`)
- Plus any email in `ADMIN_EMAILS` env
- Any admin can promote/demote any other user

No hierarchy beyond that. Audit log captures role changes.

---

## Build phases

### Phase 1 — Web app (in progress)

- [x] **Step 1 — Scaffold:** Project skeleton, design system, sample-data dashboard, Auth.js config, schema. Runnable.
- [ ] **Step 2 — DB + Auth wiring:** Replace sample data with real DB queries. Gate routes via middleware. Console preference persistence.
- [ ] **Step 3 — Events CRUD:** Create/edit/delete forms with revision + audit writes. Catalog number auto-assignment in a transaction. Optimistic UI for snappy mobile feel.
- [ ] **Step 4 — Admin / history:** `/history` route with full audit log, revision diff view, restore from any revision, soft-delete trash + restore. Promote/demote members.
- [ ] **Step 5 — Settings:** Invite-code toggle, member list, profile edit, WhatsApp bot config surface (for phase 2 prep).
- [ ] **Step 6 — Phase 2 prep:** Stub `/api/events` JSON endpoint for the bot. Add `whatsappMessageId` and `whatsappGroupJid` fields. Webhook receiver for incoming DMs.

### Phase 2 — WhatsApp bot

- [ ] Separate repo `dnb-live-bot`, Node + Baileys, deploys to Fly.io or a VPS
- [ ] Pair via QR on a dedicated number
- [ ] Reads upcoming events from web API on schedule, renders the timeline message, edits the pinned message in the configured group
- [ ] Receives DMs, parses with a structured LLM call, fingerprints against existing events, asks for confirmation on near-matches, inserts as draft
- [ ] On 15-minute edit-window expiry, deletes and reposts (then re-pins)

### Phase 3 — Migration off Vercel

- [ ] Collapse web + bot onto a single VPS
- [ ] Move Postgres on-box (or keep Neon, depending on cost)
- [ ] Caddy/nginx reverse proxy
- [ ] Automated backups (Neon does this, but if self-hosted we need pg_dump on a schedule)

---

## Open questions

- **Timezone handling:** Events are mostly UK-time for this crew. Storing as `timestamptz` is correct. Display in the user's local timezone or always Europe/London? Default: viewer's local, with the venue location as the implicit context. Revisit if it gets confusing.
- **Invite-code rotation:** Should codes expire? Single-use? For a small crew, probably single-use with a 7-day expiry. Defer until step 5.
- **Bot message format:** WhatsApp doesn't support rich markup, just bold/italic via `*` and `_`. Need to design a plain-text timeline that's still readable. Sample format goes in `plan.md` once step 6 starts.

---

## Non-goals (explicit)

- **Payments / ticket purchase.** We only link out to the external ticket page (RA, DICE, Skiddle, etc).
- **Public discovery.** This isn't a listings site. It's a crew tool.
- **Attendee tracking.** Considered, rejected — too noisy for a friend group, the user explicitly dropped it.
- **Multi-tenant / multi-group.** One crew, one WhatsApp group, one event timeline. If someone else wants this, they fork.
