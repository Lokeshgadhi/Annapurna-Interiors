# Annapurna Interiors — website upgrade and launch checklist

## Shipped in this branch

- Brighter editorial black-and-gold homepage with the gallery immediately after the hero.
- Six service-specific pages with existing repository imagery, descriptive gallery captions, photo enlargement, tailored enquiry selection and quote links.
- Room-by-room whole-home gallery and dedicated lighting/ceiling route.
- Local area links, clean extensionless canonical/OG/structured-data/sitemap URLs and an internal-anchor validator.
- Separate villa option (custom quotation instead of an invented starting price), quote form handoff from the estimator, WhatsApp alternative to email, desktop floating WhatsApp, mobile quick contact across service and locality pages.
- Site Diaries linking the owner-confirmed Instagram profile and existing reel, plus business sameAs schema.
- Analytics events for calls, WhatsApp, email, Instagram and consultation actions using the existing GA setup. No lead PII is sent in these event parameters.
- Existing /api/leads, Netlify Function, Apps Script, private Sheets and email confirmation contract preserved. Existing form still requests email; WhatsApp provides an email-free consultation route.
- No fake customer reviews, project locations, testimonials, guarantees, package prices, Google listings or domain email addresses.

## Publish real projects and testimonials (owner approval needed)

The homepage displays a client-feedback invitation linking to the existing business WhatsApp number. The testimonial cards and completed-project section are automatically revealed when approved items are added in site-content.js. Keep the arrays empty until you have real, permission-cleared content. These design galleries use existing assets as inspiration; no gallery is represented as a verified whole-property case study.

For each finished project, collect the project title, broad locality (no private home address), scope, approved photography and consent to publish. In the projects array add an object with approved: true, title, location, scope, and image (a local URL under the existing build image directories). For a full individual case study, also collect room photos, agreed materials, before/after images, video link and any owner-approved contextual details. Add a dedicated page with a unique title, canonical, metadata and sitemap entry once those facts exist.

For each testimonial, obtain permission to publish the exact feedback and displayed name. Add an object to reviews with approved: true, name, quote, and optional project, broad location, and rating (integer 1–5, only if explicitly supplied by the customer). Do not fabricate ratings, fill these arrays using generated text, or infer reviews from photos.

Suggested message to request feedback (send manually after project handover):

> Thank you for choosing Annapurna Interiors. We would love to hear about your experience with the design, workmanship and installation. If you're comfortable, may we feature your feedback and project photos on our website and Instagram?

## Post-merge account-dependent tasks

1. Create or claim the actual Google Business Profile; use the correct service-area settings and verify ownership. Only add its genuine review URL to the website once verified.
2. Verify the domain in Google Search Console and submit https://annapurnainterior.in/sitemap.xml. Use URL inspection on the homepage and service pages; indexing is not instant or guaranteed.
3. Confirm the existing GA property receives whatsapp_click, phone_click, email_click, instagram_click, consultation_click, estimate_consultation and form_submit. Review overlap with Google Tag Manager, if used, so conversion events are not duplicated. No new tracking account was created.
4. Set up and test an inbox such as contact@annapurnainterior.in before replacing the current verified Gmail contact. Netlify lead and Apps Script mail settings must also be updated if the business changes inboxes.
5. Confirm package rates and actual material brands before advertising new figures or warranties. The website retains the published starting estimates and offers a custom villa quote.
6. Review the Netlify deploy preview at 1440, 1024, 768, 480 and 375px. Use Lighthouse on the deployment and test keyboard navigation, gallery lightbox, menu, estimate-to-form, CTA and WhatsApp. Check that any local images in newly approved content load correctly.
7. Run npm run lint, npm test, and npm run build. Submit one authorized test enquiry after the production deploy, then confirm reference, Google Sheet record and both confirmation emails. Do not test against the live backend automatically.
8. Ensure content, route redirects and canonical URLs are correct on the deployed domain; retain preview noindex behavior.
