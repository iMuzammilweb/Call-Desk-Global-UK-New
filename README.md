# Callingdesk Global — website

Astro 7 site for Callingdesk Global (call answering, customer support, order taking and growth services).
Pages are rendered on the server from a small JSON database, so changes made in the admin console show up immediately.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build -> dist/
npm start          # runs the built server (set PORT / HOST as needed)
npm run check      # type-check .astro / .ts / .tsx files
```

Requires Node.js 22.12 or newer.

## Project layout

```
src/
  pages/                 one file per URL
    index.astro          home (layout follows design-reference/homepage-mockup.png)
    about, services, pricing, refer, contact, book-consultation
    privacy, terms, cookies, 404
    admin.astro          admin console (React island, client-only)
    api/                 JSON API (enquiry forms, content, leads, admin auth)
  layouts/               BaseLayout (SEO, header, footer, dialogs), LegalLayout
  components/
    Header, Footer, CtaBand, Dialogs
    sections/            Hero, SolutionsStrip, CoverageWhy, Services, Industries, Pricing, Faq …
    forms/               shared enquiry form shell + consultation / quote forms
    ui/                  Icon, Logo, Picture, Field, SectionHeader, SocialLinks
    admin/               React admin console (AdminApp wraps the original AdminPanel)
  lib/                   db (JSON store), auth (signed sessions), password (scrypt), site helpers
  scripts/site.ts        dialogs, forms, search, scroll reveal (vanilla TS, ~5 KB)
  styles/global.css      Tailwind v4 + design tokens (colours, type scale, buttons)
data/calling_desk_db.json  content, packages, services, leads …
design-reference/        original design mockup and logo files (not served)
legacy-react/            the previous React + Express version, kept for reference
```

## Admin console

Open `/admin` (also linked as "Staff Login" in the footer).
The existing admin password still works. It is now stored as a scrypt hash, and the old built-in master
passwords (`admin123` etc.) have been removed. **Change the password** under *Security* after the first login.

Sessions are HMAC-signed tokens that expire after 12 hours. Set `SESSION_SECRET` (32+ chars) in production;
otherwise a secret is generated once and stored in `data/.session-secret`.

## Environment variables

| Name | Purpose |
| --- | --- |
| `SESSION_SECRET` | Signs admin session tokens (recommended in production). |
| `DATA_DIR` | Folder containing `calling_desk_db.json` (default `./data`). Must be writable. |
| `PORT`, `HOST` | Where `npm start` listens. |

## Deploying

Any Node host works (VPS, Render, Railway, Fly.io…). Run `npm run build`, then `npm start`.
The `data/` folder must be on persistent, writable storage because enquiries and admin edits are saved there.
