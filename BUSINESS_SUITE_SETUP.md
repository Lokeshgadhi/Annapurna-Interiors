# Annapurna Business Suite — launch checklist

## Public experience (no infrastructure change required)

- /project-portfolio: approved project case studies from the existing site-content.js (and, when enabled, the dashboard); existing images are explicitly inspiration until permission is obtained.
- /quote-builder: editable width × height × quantity, per-square-foot agreed rates, discount, tax entered by the user, line totals, branded print/save as PDF and WhatsApp quote request. No contractor rates or taxes are advertised without owner confirmation. Rates can be set in the approved public configuration if desired.
- /materials-catalogue: shortlist cabinetry, finishes, hardware, countertops, handles and lighting; photos are design references, not live inventory or exact sample swatches.
- /book-consultation: preferred date and time, phone/video/site-visit request, existing lead API and email flow. This is a request, not confirmed slot availability or a calendar integration.
- /design-visualizer: public room brief with a local (not uploaded) image preview and WhatsApp concept request.
- Homepage planning links, updated sitemap and private noindex pages. Public planning pages use the existing GA measurement ID and send event names/page paths only. No analytics scripts on admin/private customer portal.

## Private launch — owner steps, not automatically enabled

The /admin frontend and /customer-portal are implemented. On Netlify deploy previews the admin page offers an explicitly labeled, browser-tab-only demo. Neither admin nor customer data can be read on previews. Production operations fail closed until the following steps are complete.

1. Back up the existing private spreadsheet and Apps Script project. Verify that the current lead sheet and messages work before changing anything.
2. In a private local checkout run `npm run suite:secrets`. Save the randomly generated staff access key in a password manager. Do not put the key or any secrets in source code, browser storage, public messages or screenshots.
3. Add the new Business.gs file to the existing Apps Script project and update Code.gs with the new dispatch branch. Preserve existing Script Properties (SHARED_SECRET and SPREADSHEET_ID). Add the generated suite secret under the new **SUITE_SHARED_SECRET** Script Property. The business records tab is created only on the first authorized request.
4. Redeploy a new version of the Apps Script web app. Keep the existing lead URL/secret configuration. Set the new URL to `SUITE_APPS_SCRIPT_URL` (the official script.google.com HTTPS deployment URL).
5. In Netlify Production functions environment variables set `ADMIN_KEY_SHA256`, `SUITE_SESSION_SECRET`, `SUITE_SHARED_SECRET`, `SUITE_APPS_SCRIPT_URL`. Use a separate shared secret, not the old lead credential. Default production host allowlist is annapurnainterior.in and www.annapurnainterior.in; optionally set `SUITE_HOSTS` to explicitly permitted production hostnames only. Do not share production variables with deploy-preview or branch contexts. Changing the variables requires redeploying.
6. Open /admin on production, sign in with the generated staff key, verify that the existing leads are listed. Verify a record can be created and edited in the private Business Records tab using one explicitly authorized test record; check Google Apps Script execution logs, access, and existing lead submission. No real test lead was sent here.
7. Enable `SUITE_PUBLIC_CONTENT=true` after comparing and approving the review and portfolio publishing process. Approved records are projected through an allowlisted public response; no contact details or project key hashes are intentionally included. An owner must obtain consent for the display name, text, rating, exact images and broad location. Do not add addresses or personal info to public fields. Allow up to two minutes for cached public content.
8. Projects: create a record, set agreed value/paid amount and customer-visible status/update. Issue a random private tracking key from the project row, copy it once, and communicate it only to the authorized customer (never in a query string). The key can be rotated or revoked; customer portal shows only allowlisted fields. No payment transaction or payment gateway is included. Payment and expense screens are manual records; they are not accounting reports.
9. The initial dashboard uses a single high-entropy staff key and 8-hour signed HttpOnly SameSite=Strict sessions. For multiple employees, replace with individual SSO/role accounts and audit logs before granting access. The current small-business Sheets implementation reads the latest 500 records per module, so migrate to a dedicated database with pagination and audit trails before scale. Periodically rotate credentials and review access. Revoke lost customer tracking keys.
10. For production verification, check /admin and /customer-portal noindex and no-store headers, wrong-key handling, unauthorized API denial, portal data boundaries, and logout. Test both a newly approved public case study and a revoked permission. Verify preview domains do not have production access.

## Optional staff-only AI image concept generator

The public photo preview never uploads a photo automatically. The staff module has an optional, gated OpenAI image-edits integration. It is disabled by default. The owner's API project, billing decision, provider data terms, customer permission, organization verification/model access, and Netlify runtime timeout must be checked before enabling.

- Set `OPENAI_API_KEY` (Production functions only), `AI_IMAGE_MODEL` (an enabled image-edit model supporting JPEG output), `AI_VISUALIZER_ENABLED=true`. Consult official documentation: https://developers.openai.com/api/reference/resources/images/methods/edit .
- Configure API project spending limits and usage alerts. Each deliberate click requests one paid generation; there is no anonymous AI endpoint. The server resizes client-selected input and sends a consented photo and brief, avoids automatic public upload, requests no stored edit state, and returns a downloadable conceptual image.
- Treat output as illustrative only. Confirm that photo permission includes transfer to the provider. No image call was made or paid generation performed in development.

## Google and Instagram reach — owner/account-dependent

- Create/claim the actual Google Business Profile; choose the real business name, service area, contact, opening hours and categories. Complete ownership verification before publishing links or asking for Google reviews. Do not use private addresses or fake reviews.
- Verify https://annapurnainterior.in in Google Search Console using the owner's approved method. Submit the existing sitemap.xml and inspect the home, project-portfolio, quote-builder, booking and service pages.
- Check existing GA property receives `planning_tool_click`, `quote_print`, `quote_whatsapp`, `material_shortlist`, `design_brief`, `consultation_request`, and actual verified lead submits. Verify the existing GTM setup is not duplicating GA pageviews/events; mark appropriate conversion events only after testing.
- Add consented photographs, short before/after reels, and real customer feedback. Publish 2–3 useful case-study reels per week, link each to its relevant landing page. Avoid unsupported guarantees, fake ratings or fabricated project addresses.
- Establish a legitimate business email/domain inbox first and test delivery before updating contact records.
- Google or Instagram ad campaigns require owner-approved budget, business account, billing and campaign targeting. No account, advertising spend, or automated customer messaging has been performed. Use source-specific UTM URLs and track enquiry/consultation conversions; confirm actual attribution before increasing spend.

## Validation

Run `npm run lint`, `npm test`, `npm run build` before merging. Preserve existing production lead function. The automated suite tests mock storage and provider access; no live customer data, account configuration, real payments or paid AI API have been accessed. Review the Netlify preview before publish.
