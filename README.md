# Annapurna Interiors website

Static black-and-gold marketing website for Annapurna Interiors, founded by Lokesh Kumar Gadhi in Hyderabad, Telangana. Complete-home packages and the 1BHK offer start at ₹1.5 lakh.

## Features and structure

- `index.html`: homepage, services, pricing, portfolio, FAQ, contact and assistant
- `*-hyderabad.html`: service and locality landing pages
- `privacy-policy.html`: website privacy notice
- `style.css`, `script.js`: shared responsive design and progressive enhancement
- `api/leads.mjs`: host-neutral lead API with server-side validation
- `netlify/functions/leads.mjs`, `netlify.toml`: Netlify Function adapter and same-origin `/api/leads` route
- `google-apps-script/Code.gs`: Google Sheets storage and confirmation/owner emails
- `site.config.json`, `scripts/sync-site-url.js`: central production URL and generated SEO URL synchronization
- `sitemap.xml`, `robots.txt`, `vercel.json`: search and hosting configuration
- `scripts/validate-site.js`: consistency, metadata, link, accessibility and asset checks

## Local setup and testing

Run `python -m http.server 8000` from the repository root and visit `http://127.0.0.1:8000/`. Do not use `file://`. Use `npm run lint`, `npm test` and `npm run build` before deployment. The production build is written to `dist/`. Test navigation at 375, 480, 768, 1024 and 1440px; keyboard flow; reduced motion; portfolio; assistant; call/WhatsApp links; and form validation. Never send production form data during tests.

## Integrations

Google Analytics uses `G-N0H3NL65C2`. Forms submit JSON to `/api/leads`. The hosting function validates the request and forwards it server-to-server to the preserved Apps Script deployment. Apps Script appends the lead to a `Website Leads` tab, sends customer confirmation and owner notification emails through `MailApp`, and returns explicit JSON. The UI resets and conversion events fire only after `success: true`.

### Google Sheets backend setup

1. Create or select the destination Google Sheet and copy its spreadsheet ID.
2. Create an Apps Script project, paste `google-apps-script/Code.gs`, and add script properties `SPREADSHEET_ID` and `SHARED_SECRET`.
3. Deploy it as a Web App executing as the owner and allow the hosting function to reach it. Apps Script commonly labels this access setting “Anyone”; the shared secret remains mandatory because the endpoint is otherwise public.
4. Set the hosting environment variables from `.env.example`. `APPS_SCRIPT_SHARED_SECRET` must exactly match the Apps Script property and must never appear in HTML.
5. Update `GOOGLE_APPS_SCRIPT_URL` if Apps Script produces a new deployment URL.
6. Verify with a non-production sheet and email, then run `node --test tests/leads.test.mjs`.

The sheet stores a hashed IP only for abuse limiting, never the raw address. Idempotency keys prevent duplicate rows and emails during retries.

Third-party assets are pinned to explicit versions. SRI is not currently enabled for Google Fonts or Analytics because those services may serve dynamic or loader-managed resources; adding unverified hashes could block required functionality. Font Awesome should receive a verified integrity hash in a deployment preview before enforcing it.

## Deployment and domain cutover

Deploy with `netlify.toml`; Netlify runs the dependency-free Node build and publishes `dist/`. Configure `GOOGLE_APPS_SCRIPT_URL`, `APPS_SCRIPT_SHARED_SECRET`, `IP_HASH_SALT`, and optionally `ALLOWED_ORIGINS` in Netlify before publishing. `site.config.json` is the source of truth for the production origin; run `npm run sync:site-url` after changing it. For a domain or hosting change:

1. Connect apex and `www`, verify HTTPS and choose the preferred hostname.
2. Add hostname and old-site redirects.
3. Update `site.config.json`, run the URL synchronization command, and verify canonicals, Open Graph URLs, JSON-LD URLs, sitemap and robots.
4. Add Search Console and submit the sitemap.
5. Verify analytics, redirect the previous Vercel URL, and re-test pages and social previews.

Inquiry data is used to contact leads. Analytics and third-party services are described in `privacy-policy.html`.
