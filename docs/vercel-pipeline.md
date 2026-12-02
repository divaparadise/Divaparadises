# Vercel Deployment Pipeline Scaling

This document captures the deployment expectations for Divaparadises.com on Vercel. It complements the guidance in `PROJECT_ENVIRONMENT_RULES.md` (Vercel hosting, environment, build, and production requirements) by outlining how to scale the pipeline safely and reliably.

## 1. GitHub → Vercel workflow

1. Link the existing GitHub repository `divaparadise/Divaparadises` to a Vercel project.
2. Use `main` as the production branch and enable Preview Deployments (per pull request/branch) for automated testing.
3. Configure the project root to `apps/divaparadises-web` so Vercel runs the correct `package.json` (build scripts, lint, Prisma commands).
4. Enable the Vercel GitHub Integration to run Analytics, Environment Variable secrets, and Automatic Deployments on push events.

## 2. Environment Matrix

| Environment | Branch | Verification steps | Notes |
|---|---|---|---|
| Production | `main` | `npm run lint`, `npm run build`, `npx prisma migrate status` (via `apps/divaparadises-web` root) | Primary deployment target; keep values locked in Vercel Secrets. |
| Preview | Feature branches or PRs | Run `npm run lint` + `npm run build` (configured under "Build & Output" settings) | Provides 1:1 environment for QA; caching can be toggled via `vercel.json` if added. |
| Development (optional) | `dev` branch or tag | Same commands as Production plus `npm run dev` for local parity tests | Use when experimenting with architecture changes. |

### Key Environment Variables (set in Vercel Dashboard)
- `NEXT_PUBLIC_*` values required for client features.
- Prisma/Supabase secrets: `DATABASE_URL`, `SUPABASE_DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_ANON_KEY`.
- Deployment tokens or flags: `VERCEL_TOKEN`, feature flags like `NEXT_PUBLIC_ENABLE_GSAP_LOGS`.
- Keep `.env.local` files out of Git; only store secrets inside Vercel's environment variables and reference them from runtime code (`process.env`).

## 3. Build & Output Settings

- Root directory: `apps/divaparadises-web`.
- Install command: default (`npm install`).
- Build command: `npm run build` (runs Next.js build with Tailwind v4 and Prisma codegen).
- Output directory: Vercel auto-detects Next.js App Router; no manual output directory required.
- Enable `Clean URLs` and `Trailing Slash` options per design requirements (if necessary).

## 4. Scaling the Pipeline

1. **Parallel checks** – Use Vercel’s preview deployments to run separate verification steps (lint/build) per branch. Configure GitHub branch protections (e.g., require Vercel preview deployment success) to gate merges.
2. **Monorepo awareness** – Because the project lives in a monorepo, only build `apps/divaparadises-web`. Use the "Ignored Build Step" or Vercel CLI `vercel.json` (if added later) to skip irrelevant paths and reduce build time.
3. **Caching strategy** – Leverage Vercel’s default caching plus `next/cache` and Prisma query caching where possible to speed repeated builds. Ensure `node_modules` and `.next` are cached between builds.
4. **Edge Functions & Incremental Adoption** – Deploy critical actions (e.g., Supabase checks) as Server Actions/Edge Functions; monitor cold starts using Vercel’s analytics dashboard.
5. **Dependency Management** – Pin versions (already done in `package.json`) to maintain deterministic builds. Regularly audit with `npm audit` as part of pipeline steps.

## 5. Monitoring and Rollback

- Monitor deployments via Vercel Analytics and Alerts (set up email/Slack) to detect failed builds, slow server responses, or high error rates.
- Use Vercel’s rollback buttons to revert to the last known good deployment if an issue is detected.
- Record release notes in `docs/deployment/` or in GitHub releases referencing the deployment timestamp for every major change.

## 6. Optional Enhancements

- **Custom `vercel.json`** – Add a `vercel.json` when you need redirects, headers, or custom caching rules.
- **CI/CD Hooks** – Integrate GitHub Actions for cross-service checks (Supabase schema validation, Prisma migrations) and trigger Vercel deployments via the API if needed.
- **Health-check script** – Add a script (e.g., `npm run health-check`) that runs diagnostics post-deploy (e.g., hitting key routes). Configure Vercel to call it as part of the post-deploy webhook if deeper validation is needed.

## 7. Action Items for Scaling

1. Complete Vercel project setup with `main` branch and environment variables.
2. Configure GitHub branch protections requiring Vercel preview checks.
3. Document any additional secrets in a secure vault and rotate them regularly.
4. Add monitoring/alert destinations within Vercel and record deployment metadata for traceability.

Keep this file updated when the deployment workflow changes (new env vars, verification steps, or Vercel features).

---

## 8. GitHub Actions workflows

Two workflows live in `.github/workflows/`:

| Workflow | Trigger | What it does |
|---|---|---|
| `ci.yml` | push / PR to `main` | `npm ci` → `prisma generate` → `npm run lint` → `npm run build` → `npx tsc --noEmit` (job `verify`), plus `npm run db:validate` (job `prisma`). Uses placeholder env values only — never real secrets. |
| `vercel-deploy.yml` | manual (`workflow_dispatch`) | Pulls the Vercel environment, builds with `vercel build`, then deploys with `vercel deploy --prebuilt`. Secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` are already configured in the repo. |
| `deploy-after-ci.yml` | `workflow_run` on `CI` completed (branch `main`) | Auto-deploys to production **only when CI concluded `success`**, checking out the exact SHA that passed. Acts as a soft gate when branch protection is unavailable. |

### Vercel project (linked)

| Item | Value |
|---|---|
| Project | `divaparadises-main` (`prj_8O5vCqGd9jJmXj3vhif7SRRyvkLY`) |
| Team / org | `divaparadises-3987s-projects` (`team_uMbG191k7QtAW5YnA9AA7Sgi`) |
| Framework | Next.js |
| Root directory | `apps/divaparadises-web` |
| Domain | `divaparadises.vercel.app` |

The token in `.env.local` (`Token=vcp_…`) is the source for the `VERCEL_TOKEN` secret; `.vercel/` is git-ignored so local links are never committed.

Notes:
- `npm run build` must run before `npx tsc --noEmit` because Next 16 writes `LayoutProps` / `PageProps` into `.next/types`, which `tsconfig.json` includes.
- `concurrency` cancels superseded CI runs and serialises Vercel deploys per ref.
- Add branch protection on `main` requiring the `verify` + `prisma` checks so Vercel previews are always green before merge. (See [`docs/branch-protection.md`](branch-protection.md) — note: private repos need GitHub Pro for this feature.)