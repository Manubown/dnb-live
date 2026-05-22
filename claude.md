# Claude — working notes for d/n/b live

A Next.js web app for tracking DnB events for a WhatsApp crew. Replaces the manual "copy/paste timeline into chat" workflow. Phase 2 adds a Baileys-based WhatsApp bot on a separate VPS that posts/edits a pinned timeline message and accepts new events via DM.

You are picking up after step 1 (scaffold complete). Read `plan.md` for the full roadmap, `todo.md` for the current task list. This file is your operating manual.

---

## Stack — non-negotiable

- **Next.js 15** App Router, **React 19**, **TypeScript** strict
- **Tailwind v4** (CSS-based config via `@theme {}` in `globals.css` — NO `tailwind.config.ts`)
- **Drizzle ORM** with **Neon Postgres** (serverless driver, not pg)
- **Auth.js v5** (`next-auth@5.0.0-beta.x`) with **Resend** magic links
- **Drizzle adapter** for Auth.js — see `src/auth.ts`
- Path alias `@/*` → `src/*`

Do not swap any of these. If a dep needs upgrading, check that the Auth.js + Drizzle + Neon trio still works together (this combo is fiddly).

---

## Design system — the rules

Read these before touching any component. They exist because the user explicitly rejected "AI-slop" aesthetics.

### Fonts (set in `layout.tsx`, exposed via CSS vars)
- **Sans / display / body:** Bricolage Grotesque (`var(--font-bricolage)`)
- **Mono / data / system chrome:** JetBrains Mono (`var(--font-jetbrains)`)
- Two weights only: **400** and **500**. Never 600, 700, 800. The "chunky" feeling comes from font-size, letter-spacing, and the typeface — not weight.
- Headliner names: sans-serif, tracking `-0.01em` to `-0.04em` depending on size
- Catalog numbers, dates, times, labels: monospace, uppercase, letter-spacing `0.18em–0.24em`

### Colors (defined in `globals.css` `@theme`)
```
canvas         #0a0a0a   page background
surface        #131312   raised
surface-raised #1a1a18   hover state on rows
border         #1f1f1f   default
border-strong  #2a2a2a   inputs, buttons

fg             #f0f0f0   primary text
fg-muted       #888888   secondary
fg-dim         #555555   tertiary / disabled

accent-green   #c5ff00   "locked in", primary CTA, success
accent-pink    #ff2a8a   urgent, next-up, sold-out
accent-amber   #ffb000   warnings, edits
```

### The urgency model — this is the heart of the UI
Every event has a derived urgency based on days remaining:
- `urgent` (≤10 days) → **accent-pink**
- `soon` (11–21 days) → **accent-green**
- `future` (>21 days) → **fg** (neutral)
- `past` → **fg-dim**
- `draft` (no startsAt or status='draft') → **fg-dim** + dashed borders, em-dash where the day count would be

`urgencyFromDays()` in `src/lib/utils.ts` is the single source of truth. Anything that needs to react to urgency calls it. Do not hardcode color decisions in components — derive them from urgency.

### Tailwind class hygiene
- Tailwind v4 JIT needs **explicit class strings**. Never `border-${color}` or string interpolation. Use lookup objects (see `tickets-button.tsx` for the pattern).
- Use `cn()` from `@/lib/utils` for conditional classes.
- Custom colors are auto-generated from `@theme` — `bg-canvas`, `text-accent-green`, `border-border-strong`, etc.

### Mobile-first — required
- Base styles target ~375px mobile width
- Use `sm:` (640px), `md:` (768px) to enhance, never to fix
- Every interactive element: `min-h-[44px]` minimum (touch target)
- On mobile, multi-column grids stack vertically — use `flex flex-col sm:grid sm:grid-cols-[...]`
- Test the dashboard at 375px width before declaring anything done

### Motion — minimal, intentional
- One animation in the chrome: the pulse dot next to the logo (signals "data is live")
- `fade-up` on event cards for first paint
- Hover transitions: 150ms, `transition-colors` only
- `prefers-reduced-motion` honoured in `globals.css`
- Do not add: page transitions, scroll animations, parallax, or anything decorative

### Capitalization
- Headlines and section labels: **sentence case** ("Drop your email.")
- Monospace UI labels: **lowercase** ("next up", "tickets", "sign in")
- Catalog numbers: literal format `YYYY-NNN` (e.g. `2025-026`)
- Headliner names: as the artist styles themselves (e.g. "Goldie b2b Ultra Naté", "Chase & Status")

---

## Data model — key invariants

### Catalog numbers
- Yearly-reset: `(catalogYear, catalogNumber)` is a unique tuple
- Display string: `formatCatalog(year, num)` → `"2025-026"` (always zero-padded to 3 digits)
- When creating a new event: take `max(catalogNumber) + 1` for the current year, or `1` if it's a new year. **Wrap this in a transaction** to avoid races.

### Revisions — never destructive
- Every mutation creates a row in `event_revisions` with a full JSON snapshot
- `events.currentRevisionId` points at the latest
- Revert = create a NEW revision matching an OLD revision's data. Do not delete the timeline.
- Soft delete = `events.deletedAt` set. Restore = unset + write a new revision.

### Audit log — write to it, always
Every action that mutates state writes an `audit_log` row: `event_create`, `event_update`, `event_delete`, `event_restore`, `event_revert`, `user_promote`, `user_demote`, `sign_in`. The dashboard "console" feed reads from this table.

### Roles
- Two values: `'member' | 'admin'` (enum `user_role`)
- First user ever to sign in → admin (handled in `src/auth.ts` `events.signIn`)
- Plus any email in `ADMIN_EMAILS` env (comma-separated)
- Any admin can promote/demote any other user (will be built in step 4). No super-admin tier.

### Console preference
- Per-user, stored on `users.consolePreference`: `'auto' | 'open' | 'closed'`
- `auto` = closed for members, open for admins (default for everyone on signup)
- User's explicit choice always wins over `auto`

---

## File organisation

```
src/
  app/
    layout.tsx              # fonts, metadata, root html
    page.tsx                # dashboard (currently sample data)
    globals.css             # Tailwind v4 + @theme tokens
    sign-in/
      page.tsx              # magic link form
      check-email/page.tsx  # "link sent" confirmation
    api/auth/[...nextauth]/route.ts
  components/
    header.tsx              # top bar
    next-up-card.tsx        # hero for the next event
    event-row.tsx           # row in upcoming list
    days-countdown.tsx      # client component, ticks every minute
    tickets-button.tsx      # urgency-aware CTA
    console-toggle.tsx      # header button (panel itself = step 2)
    pulse-dot.tsx           # the heartbeat indicator
  lib/
    db/
      index.ts              # Drizzle client
      schema.ts             # all tables + types
    auth.ts                 # (server-side helpers — to be added)
    utils.ts                # cn, dates, days-until, urgency, formatCatalog
    sample-events.ts        # placeholder data; delete in step 2
  auth.ts                   # Auth.js config + signIn/signOut export
  middleware.ts             # currently no-op; gates routes in step 2
```

When adding files:
- Server components by default; mark `"use client"` only when needed (state, effects, browser APIs)
- Co-locate small route-only components in the route folder; promote to `components/` when used by ≥2 places
- One component per file, named export matching the file (kebab-case file, PascalCase export)

---

## Conventions

- **Server actions for mutations.** Not API routes. Define them next to the page or in a `_actions.ts` file.
- **Zod for every form input.** Define a schema; parse server-side; never trust the client.
- **Dates are `Date` everywhere internally.** Serialize to ISO strings only at the React boundary (client components).
- **Comments only when the why isn't obvious.** Don't narrate the what.
- **No `any`.** Use `unknown` and narrow, or define the type.

---

## When in doubt

1. Check `plan.md` for the architectural intent.
2. Check `todo.md` for what's actually next.
3. The user is the operator of a real DnB crew. Default to terse, mobile-friendly, no-faff UX. They will notice fussy UI.
4. The user explicitly chose "terminal structure, maximalist colour, mobile-first, reactive". Re-read that triad if you find yourself adding something that doesn't serve it.
