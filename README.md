# SacraLink

A multi-parish management, sacrament scheduling, virtual sanctuary, and community engagement platform built with React, Vite, Expo (React Native), and Supabase.

---

## Repository Structure

| Directory | Purpose |
| :--- | :--- |
| `web/` | Web application (React 19, TypeScript, Vite, Tailwind CSS) |
| `mobile/` | Mobile application (Expo 57, React Native, Expo Router, NativeWind) |
| `supabase/` | Database migrations (`migrations/`), Edge Functions (`functions/`), and CLI config |
| `scripts/` | Utility scripts (database backups, optional schedule seeding) |
| `docs/` | Architecture Decision Records (`adr/`), testing guides, and release checklists |

---

## Prerequisites

- **Node.js** (v20+ recommended) & `npm`
- **Docker Desktop** (required for local Supabase and database backups)
- **Supabase CLI** (`npx supabase` or global install)
- **Expo Go** or Android/iOS emulator (for `mobile/`)

---

## Local Setup

### 1. Local Supabase (Database & Edge Functions)

```bash
# Start the local Supabase stack (requires Docker Desktop)
npx supabase start

# Apply all migrations and reset the local database
npx supabase db reset
```

> **Note on migrations:** Some early migration files share numeric prefixes (`003`, `009`, `018`, `026`, `027`, `039`, `052`). Test `supabase db reset` or `supabase db push` against a fresh database before deploying to a new Supabase project.

### 2. Web App (`web/`)

```bash
cd web
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_TURNSTILE_SITE_KEY
npm run dev
```

### 3. Mobile App (`mobile/`)

```bash
cd mobile
npm install
cp .env.example .env
# Fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
npm start
```

---

## Environment Variables & Secrets

- **Web:** See `web/.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DEMO_MODE`, `VITE_JITSI_DOMAIN`, `VITE_TURNSTILE_SITE_KEY`, optional `VITE_FALLBACK_PANORAMA_URL`).
- **Mobile:** See `mobile/.env.example` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_JITSI_DOMAIN`, optional `EXPO_PUBLIC_FALLBACK_PANORAMA_URL`).
- **Supabase Edge Functions & Scripts:** See `supabase/.env.example` (`GEMINI_API_KEY` / `GEMINI_API_KEYS`, `RESEND_API_KEY`, `DUMMY_EMAIL_MODE`, `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`).

---

## Deployment

### Edge Functions

The `supabase/functions/` directory contains 4 Edge Functions:
- `church-ai-chat`
- `parish-assistant`
- `send-qr-otp`
- `sync-church-knowledge`

Set secrets and deploy via Supabase CLI:

```bash
npx supabase secrets set GEMINI_API_KEY=... RESEND_API_KEY=...
npx supabase functions deploy church-ai-chat parish-assistant send-qr-otp sync-church-knowledge
```

### Web Hosting (Vercel)

`web/vercel.json` is pre-configured with SPA rewrites and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`). Set the `web/` directory as the Root Directory in Vercel and configure the `VITE_*` environment variables.

---

## Branching & Release Workflow

- **`main`**: Integration, staging, and automated testing branch.
- **`feature/demo-mode`**: Production deployment branch for live client demos and production pushes.

---

## Verification & Testing

```bash
# Web typecheck, build, and lint
cd web
npm run build
npm run lint

# Web local Playwright E2E suite (requires local Supabase; see docs/agents/local-testing.md)
npm run test:e2e:local

# Mobile typecheck
cd mobile
npm run typecheck
```

---

## Rebranding / Cloning Checklist (New Deployment)

If you are deploying a fresh instance or cloning this project for another organization:

1. **Create a new Supabase project** (never share a project across separate deployments), push migrations, and deploy all 4 Edge Functions with fresh `GEMINI_API_KEY` and `RESEND_API_KEY` secrets.
2. **Update `supabase/config.toml`**: Change `project_id` to your new project name.
3. **Update `mobile/app.json`**: Change `expo.name`, `expo.slug`, `expo.scheme`, and `expo.android.package`.
4. **Provision fresh `.env` files** in `web/` and `mobile/` with your new Supabase URL, anon key, and Cloudflare Turnstile site key.
5. **Rotate any development credentials/keys** if handing over ownership of existing accounts.
