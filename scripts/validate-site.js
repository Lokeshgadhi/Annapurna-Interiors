const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const siteUrl = String(config.siteUrl || '').replace(/\/$/, '');
const defaultImageUrl = `${siteUrl}${config.defaultImage}`;
const files = fs.readdirSync(root).filter(file => file.endsWith('.html'));
const errors = [];
const privatePages=new Set(['admin.html','customer-portal.html']);
const toolPages=new Set(['project-portfolio.html','quote-builder.html','materials-catalogue.html','book-consultation.html','design-visualizer.html',...privatePages]);
const fail = (file, message) => errors.push(`${file}: ${message}`);
for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  for (const [label, pattern] of [['title',/<title>[^<]+<\/title>/i],['description',/<meta name="description" content="[^"]+">/i],['canonical',/<link rel="canonical" href="https:\/\/[^"#]+">/i],['H1',/<h1\b/i],['main',/<main\b[^>]*id="main-content"/i],['skip link',/<a[^>]+href="#main-content"[^>]*>Skip to main content<\/a>/i],['Open Graph',/<meta property="og:title"/i],['Twitter card',/<meta name="twitter:card" content="summary_large_image">/i]]) if (!pattern.test(html)) fail(file, `missing ${label}`);
  if ((html.match(/<h1\b/gi) || []).length !== 1) fail(file, 'must contain exactly one H1');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/i)?.[1];
  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)">/i)?.[1];
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)">/i)?.[1];
  const twitterImage = html.match(/<meta name="twitter:image" content="([^"]+)">/i)?.[1];
  if (!canonical?.startsWith(`${siteUrl}/`) && canonical !== siteUrl) fail(file, `canonical must use ${siteUrl}`);
  if (ogUrl !== canonical) fail(file, 'og:url must match canonical');
  if (ogImage !== defaultImageUrl) fail(file, `og:image must use ${defaultImageUrl}`);
  if (twitterImage !== defaultImageUrl) fail(file, `twitter:image must use ${defaultImageUrl}`);
  for (const pattern of [/<meta property="og:site_name" content="Annapurna Interiors">/i, /<meta property="og:image:alt" content="[^"]+">/i, /<meta name="twitter:image:alt" content="[^"]+">/i]) if (!pattern.test(html)) fail(file, 'social preview metadata is incomplete');
  if (privatePages.has(file) ? !/<meta name="robots" content="noindex, nofollow">/i.test(html) : !/<meta name="robots" content="index, follow">/i.test(html)) fail(file, 'incorrect robots directive');
  if (!/<script src="\/site-runtime\.js"><\/script>/i.test(html)) fail(file, 'preview noindex runtime is missing');
  if (file !== 'index.html' && canonical !== siteUrl + '/' + file.replace(/\.html$/, '')) fail(file,'canonical must use clean route');
  const ids = [...html.matchAll(/\bid="([^"]+)"/gi)].map(match => match[1]);
  for (const id of new Set(ids)) if (ids.filter(value => value === id).length > 1) fail(file, `duplicate id ${id}`);
  for (const match of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener[^"]*noreferrer/i.test(match[0])) fail(file, 'unsafe _blank link');
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) { if (!/\balt="[^"]*"/i.test(match[0])) fail(file, 'image missing alt'); if (!/\bwidth="\d+"/i.test(match[0]) || !/\bheight="\d+"/i.test(match[0])) fail(file, 'image missing dimensions'); }
  for (const match of html.matchAll(/<(?:img|script|link)\b[^>]*(?:src|href)="(\/[^"?#]+)[^"]*"/gi)) { const asset = path.join(root, match[1].slice(1)); if (!fs.existsSync(asset)) fail(file, `missing asset ${match[1]}`); }
  for (const match of html.matchAll(/href="(\/[^"#?]+\.html)(?:#[^"]*)?"/gi)) if (!fs.existsSync(path.join(root, match[1].slice(1)))) fail(file, `broken internal link ${match[1]}`);
  const hrefPattern = /<a\b[^>]*\bhref="(\/[^"#?]*|)(?:#([^"?]+))?"/gi;
  for (const match of html.matchAll(hrefPattern)) {
    const linkPath = match[1];
    // Bare #anchors are resolved in the source document; / is the homepage.
    const targetFile = linkPath === '' ? file : linkPath === '/' ? 'index.html' : linkPath.slice(1).replace(/\/$/,'');
    const candidate = targetFile.endsWith('.html') ? targetFile : targetFile + '.html';
    if (/\.[a-z0-9]+$/i.test(targetFile) && !targetFile.endsWith('.html')) continue;
    const target = path.join(root,candidate);
    if (!fs.existsSync(target)) { fail(file, `broken internal route ${linkPath}`); continue; }
    if (match[2]) {
      const targetHtml = fs.readFileSync(target,'utf8');
      if (!targetHtml.includes(`id="${match[2]}"`)) fail(file,`missing anchor ${linkPath}#${match[2]}`);
    }
  }
  if (file !== 'privacy-policy.html' && !toolPages.has(file)) {
    if (!/id="mobile-menu"[^>]+aria-expanded="false"[^>]+aria-controls=/i.test(html)) fail(file, 'mobile menu is incomplete');
    if (!/<form class="contact-form" action="\/api\/leads"/i.test(html)) fail(file, 'contact form is not connected to the lead API');
    if (!/name="consent"[^>]+required/i.test(html)) fail(file, 'contact consent is missing');
    for (const form of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) { for (const control of form[0].matchAll(/<(?:input|select|textarea)\b[^>]*id="([^"]+)"[^>]*>/gi)) if (!new RegExp(`<label[^>]+for="${control[1]}"`, 'i').test(form[0])) fail(file, `unlabelled form control ${control[1]}`); }
  }
  if(toolPages.has(file)) {
    if(!html.includes('aria-controls="suite-nav"'))fail(file,'tool navigation is incomplete');
    if(file==='book-consultation.html'&&!/id="booking-form"/.test(html))fail(file,'booking request form missing');
    for (const form of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) { for (const control of form[0].matchAll(/<(?:input|select|textarea)\b[^>]*id="([^"]+)"[^>]*>/gi)) if (!new RegExp('<label[^>]+for="'+control[1]+'"','i').test(form[0])) fail(file,'unlabelled form control '+control[1]); }
  }
  try {
    for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      const data = JSON.parse(block[1]);
      if (data.url && !String(data.url).startsWith(siteUrl)) fail(file, 'JSON-LD url does not use the configured production URL');
      if (data.image && data.image !== defaultImageUrl) fail(file, 'JSON-LD image does not use the configured social image');
    }
  } catch (error) { fail(file, `invalid JSON-LD: ${error.message}`); }
}
const allText = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
if (/Aura Interiors|Aura's|\bAura\b/i.test(allText)) fail('site', 'old brand reference found');
const placeholderFragments = ['Project feedback shown', 'business-owner confirmation'];
const testimonialSection = new RegExp(`class="${'testimonial' + 's'}`, 'i');
if (placeholderFragments.every(fragment => allText.includes(fragment)) || testimonialSection.test(allText)) fail('site', 'unverified testimonial content found');
for (const value of ['+91 9059072432', '+91 7981058016', 'lokeshgadhi4@gmail.com']) if (!allText.includes(value)) fail('site', `missing business value ${value}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Validated ${files.length} HTML pages: metadata, H1, IDs, links, assets, images, forms, menus, JSON-LD and brand checks passed.`);
