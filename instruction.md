# Setup — d/n/b live

End-to-end instructions to get the app running locally and deployed to Vercel.

---

## 1. Prerequisites

- **Node.js** 20+ (check: `node -v`)
- **pnpm** 9+ (`npm i -g pnpm`), or npm/yarn — pnpm is what these instructions use
- A **Neon** account: <https://neon.tech> (free tier is plenty)
- A **Resend** account: <https://resend.com> (free tier: 3000 emails/month)
- A **Vercel** account for deploy: <https://vercel.com>

---

## 2. Install

```bash
pnpm install
```

If you hit peer-dep warnings around Auth.js or React 19, run:

```bash
pnpm install --strict-peer-dependencies=false
```

---

## 3. Create the database

1. Go to <https://console.neon.tech> → **New project** → name it `dnb-live`.
2. After creation, copy the **pooled** connection string (not the direct one). It looks like:
   `postgres://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require`
3. Hold on to it for the next step.

---

## 4. Create the email sender

1. Go to <https://resend.com/api-keys> → **Create API Key** → "Full access". Copy it.
2. While developing you can use Resend's shared sender `onboarding@resend.dev`. For production, verify your own domain at <https://resend.com/domains>.

---

## 5. Configure environment

Copy the template and fill it in:

```bash
cp .env.example .env
```

Edit `.env`:

```bash
DATABASE_URL="postgres://...your Neon pooled URL..."
AUTH_SECRET="...output of: openssl rand -base64 32..."
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST="true"
RESEND_API_KEY="re_..."
EMAIL_FROM="DNB Live <onboarding@resend.dev>"
ADMIN_EMAILS=""   # comma-separated; or leave blank for first-user-becomes-admin
```

Generate the auth secret:

```bash
openssl rand -base64 32
```

---

## 6. Push the schema to the database

Step 1 only — when you're ready to wire real data (step 2 of the build plan):

```bash
pnpm db:push
```

This applies `src/lib/db/schema.ts` directly to Neon. For production migrations later, switch to `pnpm db:generate` + commit the SQL.

Inspect with:

```bash
pnpm db:studio
```

---

## 7. Run

```bash
pnpm dev
```

Open <http://localhost:3000>. You should see the dashboard with sample events.

The page currently uses sample data from `src/lib/sample-events.ts`. Sign-in works once `RESEND_API_KEY` is set and the schema is pushed.

---

## 8. Deploy to Vercel

1. Push the repo to GitHub.
2. <https://vercel.com/new> → import the repo.
3. **Environment variables** — copy everything from your `.env` except `AUTH_URL` (Vercel sets it from the deployment URL automatically). Set them for **Production** and **Preview**.
4. **Deploy.**

Vercel auto-detects Next.js. First build takes ~90 seconds.

After deploy:
- Verify the deployment URL is set as `AUTH_URL` (or leave unset — Vercel handles it).
- Sign in once with your own email. You become the first admin.
- Set `ADMIN_EMAILS` in Vercel env if you want guaranteed admin emails (e.g. for a second admin).

---

## Migrating to a dedicated server (later)

The web app is plain Next.js — runs anywhere with Node 20+. To move off Vercel:

1. Build: `pnpm build`
2. Start: `pnpm start` (defaults to port 3000)
3. Front it with nginx or Caddy.
4. Keep Neon as the DB until you want to self-host Postgres.

The WhatsApp bot (phase 2) will live on the same server. See `plan.md` for the bot architecture.

---

## Troubleshooting

**"DATABASE_URL not set" warning**
The dashboard still renders (sample data), but you can't sign in. Set `DATABASE_URL` and restart.

**Magic link email never arrives**
- Check Resend dashboard → logs.
- If using `onboarding@resend.dev`, only your own Resend-account email will receive it (Resend's sandbox restriction). Verify a domain for production.

**Type errors after editing `schema.ts`**
Run `pnpm db:push` to regenerate types, then restart the TS server in your editor.

**"Failed to fetch" on first sign-in**
Usually `AUTH_TRUST_HOST` not set, or `AUTH_URL` mismatched. On Vercel, leave both unset and the runtime resolves them.
