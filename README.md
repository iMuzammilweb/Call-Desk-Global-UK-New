# Callingdesk Global — website

Astro 7 site for Callingdesk Global (call answering, customer support, order taking and growth services),
running on **Cloudflare Workers** with a **Cloudflare D1** database. Pages render on request, so changes made
in the admin console or the client portal show up immediately.

## Quick start

```bash
npm install
npm run dev        # local dev server (runs in Cloudflare's workerd runtime, local D1)
npm run build      # production build -> dist/
npm run preview    # build, then serve the real Worker locally with wrangler (http://localhost:8787)
npm run deploy     # build, then deploy to Cloudflare (needs `npx wrangler login` once)
npm run check      # type-check .astro / .ts / .tsx files
```

Requires Node.js 22.12 or newer.

## Deploying on Cloudflare (Git integration)

1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick this repo.
   (Create a **Worker**, not a Pages project.)
2. Build settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. Save. Every push to `main` builds and deploys automatically.

The D1 database `callingdesk-db` (binding `DB`, see `wrangler.jsonc`) is **created automatically on the first
deploy**. On the first request the site creates its tables and fills them from `data/calling_desk_db.json`.
No migration step is needed.

Optional: set a `SESSION_SECRET` secret (48+ random characters) under the Worker's *Settings → Variables and
Secrets*. Without it a secret is generated once and kept in D1.

**Workers Free plan (10 ms CPU per request):** the site is tuned to fit it.
- Passwords use scrypt at N=1024 (~4–5 ms) instead of the default N=16384 (~90 ms). On Workers Paid, raise
  `CURRENT_N` in `src/lib/password.ts`; existing hashes keep working.
- Public pages are kept in Cloudflare's edge cache, keyed by a content revision that changes whenever site content
  is saved, so repeat visits use almost no CPU and admin edits still show immediately. The Cache API only works on
  a custom domain (on `*.workers.dev` every visit is rendered).

## How data is stored

`src/lib/db.ts` keeps the original in-memory data model (content, services, packages, leads, stores, users,
orders, menus, customers, payments…). `src/lib/d1.ts` loads it from D1 at the start of a request and writes back
only the collections that changed. Writes are guarded by a revision token: if two requests save at the same
time, the later one is re-run on fresh data (`src/lib/tx.ts`), so nothing is overwritten.

- Page views (`src/middleware.ts`) load only the public collections, read-only.
- Every API route is wrapped in `tx()` (load → handler → commit, with retries).
- `data/calling_desk_db.json` is only the **initial seed**. After the first deploy, live data lives in D1.

## Project layout

```
src/
  pages/                 one file per URL
    index.astro          home
    about, services (+ services/[slug]), pricing, refer, contact, book-consultation
    privacy, terms, cookies, 404, sitemap.xml
    admin.astro          website admin console (React island)
    portal.astro         client portal: admin / staff / store accounts (React island)
    api/                 JSON API (enquiries, content, leads, auth, portal data)
  middleware.ts          loads a read-only data snapshot for page views
  layouts/               BaseLayout (SEO, header, footer, dialogs), LegalLayout, ConceptLayout
  components/
    sections/            Hero, Services, Industries, CallDemo, MissedCalls, Pricing, Faq …
    portal/              PortalApp, Dashboard, Accounts, Stores, Orders, Menu, Customers, Payments
    admin/               React admin console
    forms/, ui/
  lib/                   db (data model), d1 (storage), tx (transactions), auth, password, portal, seo, site
  styles/global.css      Tailwind v4 + design tokens
data/calling_desk_db.json  initial seed data
wrangler.jsonc           Cloudflare Worker + D1 config
```

## Accounts

- Website admin: `/admin`
- Client portal: `/portal` (admin, staff and store logins; businesses can sign up and are approved by an admin)

Change the sample passwords after the first deploy.
