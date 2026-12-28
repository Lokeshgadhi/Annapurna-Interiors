import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html = read('index.html');
const services = {
 'modular-kitchen-hyderabad':'Modular kitchen',
 'wardrobe-hyderabad':'Wardrobes',
 'tv-unit-hyderabad':'TV unit',
 'dining-area-hyderabad':'Dining area',
 'home-interiors-hyderabad':'Complete home interiors',
 'lighting-ceilings-hyderabad':'Other interior work'
};
test('homepage presents design gallery before services with estimator and Instagram',()=>{
 assert.ok(html.indexOf('id="portfolio"') < html.indexOf('id="services"'));
 assert.match(html, /<option value="custom">Villa \/ custom home<\/option>/);
 assert.match(html, /id="estimate-quote"/);
 assert.ok(html.includes('https://www.instagram.com/annapurnainteriors.in/'));
 assert.ok(html.includes('https://www.instagram.com/reel/Dhdil-kTw7G/'));
});
test('service pages have distinct hero art, gallery anchors and contextual forms',()=>{
 const heroSources = new Set();
 for(const [name,project] of Object.entries(services)){
   const page=read(name+'.html');
   assert.match(page,/<a href="#gallery" class="cta-btn primary">Explore Designs<\/a>/);
   assert.match(page,/id="gallery"/);
   assert.match(page,/data-gallery-open/);
   assert.match(page,new RegExp('<option selected>'+project+'</option>'));
   const hero=page.match(/<picture class="hero-bg"[^>]*><img src="([^"]+)"/);
   assert.ok(hero, name); heroSources.add(hero[1]);
   assert.match(page, /class="mobile-conversion-bar"/);
   assert.match(page, /class="floating-whatsapp"/);
 }
 assert.equal(heroSources.size,Object.keys(services).length);
});
test('approved-content cards stay hidden but testimonial invitation is visible',()=>{
 assert.match(html,/id="completed-projects"[^>]*hidden/);
 assert.doesNotMatch(html,/id="client-stories"[^>]*hidden/);
 assert.match(html,/id="review-grid"[^>]*hidden/);
 assert.match(html,/Client testimonials/);
 assert.match(html,/Share Your Experience/);
 assert.match(html, /href="https:\/\/wa\.me\/917981058016\?text=Hi%20Annapurna%20Interiors/);
 assert.match(html, /href="#client-stories">Testimonials/);
 assert.match(read('script.js'), /reviewGrid\.hidden = false/);
 const window={};vm.runInNewContext(read('site-content.js'),{window});
 assert.equal(window.annapurnaContent.projects.length,0);
 assert.equal(window.annapurnaContent.reviews.length,0);
});
test('sitemap lists each clean canonical URL without legacy extension',()=>{
 const sitemap=read('sitemap.xml');
 for(const f of readdirSync(new URL('../',import.meta.url)).filter(f=>f.endsWith('.html')&&!['admin.html','customer-portal.html'].includes(f))){
   const route=f==='index.html'?'/':'/'+f.replace(/\.html$/,'');
   assert.ok(sitemap.includes('<loc>https://annapurnainterior.in'+route+'</loc>'),route);
 }
 assert.doesNotMatch(sitemap, /<loc>[^<]*\.html<\/loc>/);
});
test('all enquiry forms keep supported API fields, consent and email-free WhatsApp alternative',()=>{
 for(const f of readdirSync(new URL('../',import.meta.url)).filter(f=>f.endsWith('.html')&&!['privacy-policy.html','admin.html','customer-portal.html','project-portfolio.html','quote-builder.html','materials-catalogue.html','book-consultation.html','design-visualizer.html'].includes(f))){
  const page=read(f);
  assert.match(page,/class="contact-form" action="\/api\/leads"/);
  for(const field of ['name','phone','email','project','consent'])assert.match(page,new RegExp('name="'+field+'"[^>]*required'));
  assert.match(page,/Prefer not to use email\?/);
 }
});
