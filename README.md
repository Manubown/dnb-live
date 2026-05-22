# d/n/b live

A web app for tracking drum & bass events. Built for a WhatsApp crew to replace the manual "paste the schedule" workflow. Phase 2 adds a bot that posts and edits a pinned timeline in the group.

```
Stack:  Next.js 15 · Tailwind v4 · Auth.js v5 · Drizzle · Neon Postgres · Resend
Status: Step 1 — scaffold complete (renders sample data; ready to wire DB)
```

---

## Quick start

```bash
cp .env.example .env
# fill in DATABASE_URL, AUTH_SECRET, RESEND_API_KEY
pnpm install
pnpm dev
```

Full setup: see [`instruction.md`](./instruction.md).

---

## Docs

- [`instruction.md`](./instruction.md) — Setup, env, deploy
- [`plan.md`](./plan.md) — Architecture, decisions, phase plan
- [`todo.md`](./todo.md) — Concrete task list, current status
- [`claude.md`](./claude.md) — Working notes for AI assistance (design rules, conventions, invariants)

---

## What's in this scaffold

- Mobile-first dashboard with hero card (next event, days countdown) and upcoming list
- Magic-link sign-in (Resend)
- Drizzle schema for events, revisions, audit log, users (with role enum)
- Design system: Bricolage Grotesque + JetBrains Mono, acid-green/hot-pink urgency palette, terminal-influenced layout
- Server-side rendering with client-side day-countdown ticker

Sample events render out of the box — set `DATABASE_URL` and run `pnpm db:push` to switch to real data.

---

## License

Private. All rights reserved.
