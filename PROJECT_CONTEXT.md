# Annapurna Interiors — Project Context

## Project status

Annapurna Interiors is a production static marketing website for an interior-design business in Hyderabad, Telangana. The confirmed production origin is `https://annapurnainterior.in`, hosted on Netlify. The public enquiry form is connected to a Netlify Function, a Google Apps Script Web App, a private Google Sheet and email notifications.

The form and new Google Sheet integration were confirmed working on 21 August 2026. Never place live secrets, spreadsheet IDs, Netlify account metadata or local environment files in source control or shared archives.

## Business information

| Item | Current value |
| --- | --- |
| Brand | Annapurna Interiors |
| Founder | Lokesh Kumar Gadhi |
| Location | Hyderabad, Telangana, India |
| Primary phone | +91 9059072432 |
| WhatsApp | +91 7981058016 |
| Email | lokeshgadhi4@gmail.com |
| Published starting price | ₹1.5 lakh |
| Production URL | https://annapurnainterior.in |
| Google Analytics | G-N0H3NL65C2 |

Do not publish invented reviews, client names, ratings, awards, project counts, warranties, delivery guarantees, factory claims or other unsupported business claims. The testimonial section is intentionally omitted until the owner supplies verified feedback.

## Architecture

```text
Visitor browser
    -> POST /api/leads
    -> Netlify redirect
    -> netlify/functions/leads.mjs
    -> api/leads.mjs validation and request signing
    -> Google Apps Script Web App
    -> private Google Sheet: Website Leads
    -> customer confirmation email + owner notification email
```

The browser never receives the Apps Script shared secret, spreadsheet ID or IP-hash salt. The Netlify Function forwards validated JSON server-to-server. Apps Script rejects requests whose shared secret does not match its `SHARED_SECRET` script property.

## Main files

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage, pricing, portfolio, FAQ and enquiry form |
| `*-hyderabad.html` | Service and locality SEO landing pages |
| `privacy-policy.html` | Privacy notice for enquiries and analytics |
| `home.css`, `style.css` | Responsive black-and-gold design system |
| `script.js` | Navigation, estimator, before/after slider, form logic and assistant |
| `site-runtime.js` | Production-versus-preview robots handling |
| `site.config.json` | Central production URL and default social image |
| `api/leads.mjs` | Host-neutral lead validation and Apps Script forwarding |
| `netlify/functions/leads.mjs` | Netlify Function adapter |
| `google-apps-script/Code.gs` | Google Sheet storage and email delivery |
| `netlify.toml` | Build, function, redirect and security-header configuration |
| `scripts/validate-site.js` | HTML, metadata, link, asset and accessibility checks |
| `scripts/build-site.js` | Produces the deployable `dist/` directory |
| `scripts/sync-site-url.js` | Synchronizes absolute SEO URLs from `site.config.json` |
| `tests/leads.test.mjs` | Lead API validation and integration-contract tests |
| `.env.example` | Environment-variable names with non-secret placeholders |

## Pages and routes

- `/` — primary landing page
- `/modular-kitchen-hyderabad`
- `/wardrobe-hyderabad`
- `/tv-unit-hyderabad`
- `/dining-area-hyderabad`
- `/home-interiors-hyderabad`
- `/interior-designers-hyderabad`
- `/interior-designers-gachibowli`
- `/interior-designers-kondapur`
- `/interior-designers-kukatpally`
- `/privacy-policy`
- `/api/leads` — same-origin POST endpoint handled by the Netlify Function

## Enquiry form contract

The browser sends JSON with these fields:

- `name`
- `email`
- `phone`
- `project`
- `message`
- `source_page`
- `website` — honeypot; legitimate visitors leave it empty
- `consent` — must be `true`
- `idempotency_key`

The API validates required fields, email format, Indian mobile numbers, approved project types, consent and the idempotency key. It hashes the network identifier with `IP_HASH_SALT`, forwards the request to Apps Script and resets the form only after the backend returns explicit success.

Google Apps Script creates a `Website Leads` tab when necessary. Its columns are idempotency key, reference, submitted time, contact details, project details, source page, IP hash, user agent, lead status and email status. The raw IP address is not stored.

## Required configuration

### Apps Script properties

Configure these in Apps Script under **Project Settings → Script Properties**:

- `SPREADSHEET_ID` — ID of the private destination Sheet
- `SHARED_SECRET` — a new random 64-character value

Deploy `google-apps-script/Code.gs` as a Web App executing as the owner and accessible to **Anyone**. Copy the deployment URL ending in `/exec`.

### Netlify variables

Configure these in **Project configuration → Environment variables**:

- `GOOGLE_APPS_SCRIPT_URL` — the Apps Script `/exec` URL
- `APPS_SCRIPT_SHARED_SECRET` — exactly the same value as Apps Script `SHARED_SECRET`
- `IP_HASH_SALT` — a different random 64-character value
- `ALLOWED_ORIGINS` — optional comma-separated additional origins

Mark the two secret values as protected. They may use all scopes and the same value for all deploy contexts when plan-level scope controls are unavailable. Environment changes require a new production deployment.

Generate secrets locally without printing them:

```powershell
$sharedSecret = node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))"
$ipHashSalt = node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env.local`, generated values or copied dashboard exports.

## Local development

Prerequisites: Node.js and either Python or another static file server.

```powershell
cd "PATH_TO_PROJECT"
python -m http.server 8000
```

Open `http://127.0.0.1:8000/`. Static local serving does not emulate `/api/leads`; use Netlify Dev when testing the function locally:

```powershell
npx --yes netlify-cli@latest dev
```

Do not use `file://` and do not send production form data during automated tests.

## Validation and production build

```powershell
npm run lint
npm test
npm run build
```

The dependency-free build validates 11 HTML pages and writes the deployable site to `dist/`.

## Netlify deployment

After extracting a clean archive, authenticate and link it to the intended Netlify site:

```powershell
npx --yes netlify-cli@latest login
npx --yes netlify-cli@latest link
```

Configure the protected variables in the Netlify dashboard. Then deploy:

```powershell
npm run build
npx --yes netlify-cli@latest deploy --prod --dir=dist
```

Alternatively, after linking the site, run `scripts/configure-netlify-leads.ps1`. It prompts for the Apps Script Web App URL, validates it, updates the non-secret URL variable, builds and deploys. Secret values remain dashboard-managed.

## SEO and domain management

`site.config.json` is the single source of truth for the production origin. After a domain change:

1. Update `site.config.json`.
2. Run `npm run sync:site-url`.
3. Run lint, tests and the production build.
4. Verify canonical, Open Graph, Twitter, JSON-LD, sitemap and robots URLs.
5. Confirm the apex and `www` DNS records, HTTPS certificate and preferred-host redirect.
6. Submit `https://annapurnainterior.in/sitemap.xml` to Google Search Console.

Production receives `index, follow`; preview and staging hosts are changed to `noindex, nofollow` at runtime.

## Design and responsive behavior

- Premium black-and-gold visual identity
- Serif typography for the logo and main headings
- Sans-serif typography for navigation, body content, forms and buttons
- Gold-filled primary actions and gold-bordered secondary actions
- Responsive breakpoints around 1024, 768 and 480 pixels
- Mobile navigation locks body scrolling and closes after selection
- Mobile conversion bar contains Call, WhatsApp and Get Quote
- Reduced-motion preferences are respected
- Portfolio and below-the-fold images are lazy-loaded; the hero image is prioritized

Test at 1440, 1024, 768, 480 and 375 pixels. Confirm there is no horizontal scrolling and that the mobile action bar does not cover content.

## Release verification checklist

1. Run lint, tests and build successfully.
2. Confirm `/api/leads` is routed to the Netlify Function.
3. Submit one authorized test enquiry.
4. Confirm the success reference appears without clearing fields prematurely.
5. Confirm a row appears in `Website Leads`.
6. Confirm customer and owner emails arrive; check spam folders.
7. Verify phone, WhatsApp, email and portfolio links.
8. Verify all navigation anchors and keyboard focus states.
9. Verify canonical, social metadata, structured data, sitemap and robots.
10. Confirm no placeholders, unverified testimonials or obsolete Aura/Braze references appear publicly.

## Transfer and archive notes

A transferable archive should include source, tests, Google Apps Script code and the generated `dist/`, but exclude `.git`, `.netlify`, `.vercel`, `.claude`, `.env.local`, editor caches and legacy integration documents. The recipient must create or link their own Netlify project and configure external services with newly generated secrets.
