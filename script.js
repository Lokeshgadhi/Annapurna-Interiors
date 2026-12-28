/* Annapurna Interiors — shared progressive enhancement */
(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const safely = (name, fn) => { try { fn(); } catch (error) { console.warn(`${name} unavailable`, error); } };

  function navigation() {
    const nav = document.querySelector('.glass-nav');
    const button = document.getElementById('mobile-menu');
    const links = document.querySelector('.nav-links');
    if (!nav || !button || !links) return;
    const icon = button.querySelector('i');
    const close = focus => {
      links.classList.remove('active'); button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', 'Open navigation menu'); icon?.classList.replace('fa-xmark', 'fa-bars');
      document.body.classList.remove('menu-open'); if (focus) button.focus();
    };
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') return close();
      links.classList.add('active'); button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-label', 'Close navigation menu'); icon?.classList.replace('fa-bars', 'fa-xmark');
      document.body.classList.add('menu-open'); links.querySelector('a')?.focus();
    });
    links.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('active')) close(true); });
    addEventListener('resize', () => { if (innerWidth >= 769) close(); }, { passive: true });
    addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 50), { passive: true });

    const sectionLinks = [...links.querySelectorAll('a[href^="#"]')];
    const sections = sectionLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const activate = id => sectionLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) activate(visible.target.id);
      }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, .2, .5] });
      sections.forEach(section => observer.observe(section));
    }
  }

  function anchors() {
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]'); if (!link) return;
      const href = link.getAttribute('href'); if (!href || href === '#') return;
      let target; try { target = document.querySelector(href); } catch (_) { return; }
      if (!target) return; e.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
      if (location.hash !== href) history.replaceState(null, '', href);
      if (target.id === 'main-content') target.focus({ preventScroll: true });
    });
  }

  function comparison() {
    const slider = document.getElementById('compare-slider');
    const before = document.querySelector('.img-before'); const line = document.querySelector('.slider-line'); const handle = document.querySelector('.slider-button');
    if (!slider || !before || !line || !handle) return;
    const update = () => { const value = `${slider.value}%`; before.style.width = value; line.style.left = value; handle.style.left = value; slider.setAttribute('aria-valuetext', `${slider.value}% of the before image visible`); };
    slider.addEventListener('input', update); update();
  }

  function estimator() {
    const form = document.getElementById('estimate-form'); const home = document.getElementById('estimate-home'); const scope = document.getElementById('estimate-scope'); const output = document.getElementById('estimate-output');
    if (!form || !home || !scope || !output) return;
    const update = () => {
      const amount = Number(home.value) * Number(scope.value);
      output.textContent = home.value === 'custom' ? 'Custom quote — share your villa floor plan.' : `Indicative starting point: ₹${amount.toFixed(amount % 1 ? 1 : 0)} lakh`;
    };
    form.addEventListener('submit', e => e.preventDefault());
    home.addEventListener('change', update); scope.addEventListener('change', update);
    document.getElementById('estimate-quote')?.addEventListener('click', () => {
      const project = document.querySelector('#contact [name="project"]');
      const message = document.querySelector('#contact [name="message"]');
      if (project && !project.value) project.value = 'Complete home interiors';
      if (message && !message.value.trim()) message.value = `Home: ${home.selectedOptions[0].textContent}. Scope: ${scope.selectedOptions[0].textContent}. ${output.textContent}.`;
      window.gtag?.('event','estimate_consultation',{event_category:'conversion',home_type:home.selectedOptions[0].textContent});
    });
    update();
  }

  function forms() {
    document.querySelectorAll('.contact-form').forEach(form => {
      const button = form.querySelector('button[type="submit"]'); const label = button?.querySelector('.button-label');
      const formError = form.querySelector('.form-level-error'); const success = form.querySelector('.form-success'); let pending = false;
      form.querySelectorAll('input, select, textarea').forEach(field => field.addEventListener('input', () => { field.setCustomValidity?.(''); field.removeAttribute('aria-invalid'); const error = form.querySelector(`#${CSS.escape(field.id)}-error`); if (error) error.textContent = ''; }));
      form.addEventListener('submit', async e => {
        e.preventDefault(); if (pending) return; formError.textContent = ''; success.textContent = '';
        let firstInvalid = null;
        form.querySelectorAll('[required]').forEach(field => {
          if (field.name === 'phone') {
            const digits = field.value.replace(/\D/g, '');
            field.setCustomValidity(/^(?:91)?[6-9]\d{9}$/.test(digits) ? '' : 'Enter a valid Indian mobile number.');
          }
          const error = form.querySelector(`#${CSS.escape(field.id)}-error`);
          if (!field.checkValidity()) {
            field.setAttribute('aria-invalid', 'true');
            if (error) error.textContent = field.validity.valueMissing ? 'This field is required.' : field.validationMessage || 'Enter a valid value.';
            firstInvalid ||= field;
          }
        });
        if (firstInvalid) { formError.textContent = 'Please correct the highlighted fields.'; firstInvalid.focus(); return; }
        if (form.elements.website?.value) return;
        pending = true; form.setAttribute('aria-busy', 'true'); button.disabled = true; label.textContent = 'Sending…';
        const values = Object.fromEntries(new FormData(form));
        const createKey = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
        const payload = { ...values, consent:form.elements.consent?.checked === true, source_page:location.pathname, idempotency_key:form.dataset.idempotencyKey || createKey() };
        form.dataset.idempotencyKey = payload.idempotency_key;
        try {
          const response = await fetch(form.action, { method:'POST', headers:{ 'content-type':'application/json' }, body:JSON.stringify(payload) });
          const result = await response.json().catch(() => ({}));
          if (!response.ok || result.success !== true) {
            if (result.fields) Object.entries(result.fields).forEach(([name, message]) => { const field = form.elements[name]; const error = field?.id && form.querySelector(`#${CSS.escape(field.id)}-error`); if (field) field.setAttribute('aria-invalid','true'); if (error) error.textContent = message; });
            throw new Error(result.error || 'submission_failed');
          }
          const emailNote = result.confirmationEmailSent ? ' A confirmation email is on its way.' : ' Your inquiry is saved; email confirmation may be delayed.';
          success.textContent = `Thank you—your inquiry was saved. Reference: ${result.reference}.${emailNote}`;
          window.gtag?.('event','form_submit',{ event_category:'conversion', event_label:'Verified Contact Form', value:1, currency:'INR' });
          form.reset(); delete form.dataset.idempotencyKey; success.focus?.();
        } catch (error) {
          formError.textContent = error.message === 'rate_limited' ? 'Too many attempts. Please wait 15 minutes or contact us by phone.' : 'We could not save your inquiry. Your entries are still here—please try again or use WhatsApp.';
        } finally {
          pending = false; form.removeAttribute('aria-busy'); button.disabled = false; label.textContent = 'Send inquiry';
        }
      });
    });
  }

  function tracking() {
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]'); if (!link) return;
      const href = link.getAttribute('href');
      const event = /^\/(?:project-portfolio|quote-builder|materials-catalogue|book-consultation|design-visualizer)$/.test(href) ? 'planning_tool_click' : /wa\.me\//.test(href) ? 'whatsapp_click' : href.startsWith('tel:') ? 'phone_click' : /instagram\.com\//.test(href) ? 'instagram_click' : href.startsWith('mailto:') ? 'email_click' : /#contact$/.test(href) ? 'consultation_click' : null;
      if (event) window.gtag?.('event', event, {event_category:'conversion', page_path:location.pathname});
    });
  }

  function designGallery() {
    const links = document.querySelectorAll('[data-gallery-open]');
    if (!links.length || typeof HTMLDialogElement === 'undefined') return;
    const dialog = document.createElement('dialog'); dialog.className = 'gallery-dialog';
    dialog.setAttribute('aria-label','Enlarged design photo');
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close photo';
    const photo = document.createElement('img'); const caption = document.createElement('p');
    dialog.append(close,photo,caption); document.body.append(dialog);
    let restore;
    links.forEach(link => link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); restore = link; const img = link.querySelector('img');
      photo.src = link.href; photo.alt = img.alt; caption.textContent = img.alt;
      dialog.showModal(); close.focus();
    }));
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { photo.removeAttribute('src'); restore?.focus(); });
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  async function clientStories() {
    if (!document.getElementById('project-grid') && !document.getElementById('review-grid')) return;
    const content = window.loadAnnapurnaContent ? await window.loadAnnapurnaContent() : window.annapurnaContent;
    if (!content) return;
    const element = (tag, text, className) => {
      const node = document.createElement(tag); if (text) node.textContent = text;
      if (className) node.className = className; return node;
    };
    const projects = Array.isArray(content.projects) ? content.projects : [];
    const grid = document.getElementById('project-grid');
    const approved = projects.filter(p => p.approved === true && p.title && p.scope && p.location &&
      typeof p.image === 'string' && /^\/(?!\/)[a-z0-9/_-]+\.(?:webp|jpe?g|png)$/i.test(p.image));
    if (grid && approved.length) {
      approved.forEach(project => {
        const card = element('article',null,'project-card');
        const img = element('img'); img.src = project.image; img.alt = project.title; img.loading = 'lazy'; img.decoding = 'async';
        card.append(img,element('h3',project.title),element('p',project.location,'project-location'),element('p',project.scope));
        const details = element('a','Discuss a similar project','cta-btn outline'); details.href = '#contact'; card.append(details); grid.append(card);
      });
      document.getElementById('completed-projects').hidden = false;
    }
    const reviewGrid = document.getElementById('review-grid');
    const reviews = Array.isArray(content.reviews) ? content.reviews.filter(r => r.approved === true && r.quote && r.name) : [];
    if (reviewGrid && reviews.length) {
      reviews.forEach(review => {
        const card = element('figure',null,'review-card');
        if (Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) {
          const rating = element('div','★'.repeat(review.rating) + '☆'.repeat(5-review.rating),'review-rating');
          rating.setAttribute('role','img'); rating.setAttribute('aria-label',review.rating + ' out of 5 stars'); card.append(rating);
        }
        const context = [review.name, review.project, review.location].filter(Boolean).join(' · ');
        card.append(element('blockquote',review.quote),element('figcaption',context));
        reviewGrid.append(card);
      });
      reviewGrid.hidden = false;
    }
  }

  function chatbot() {
    const toggle = document.getElementById('chatbot-toggle'); const panel = document.getElementById('chatbot-container'); const closeButton = document.getElementById('chatbot-close');
    const input = document.getElementById('chatbot-input'); const send = document.getElementById('chatbot-send'); const messages = document.getElementById('chatbot-messages');
    if (![toggle, panel, closeButton, input, send, messages].every(Boolean)) return;
    const close = () => { panel.classList.remove('active'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); };
    const open = () => { panel.classList.add('active'); toggle.setAttribute('aria-expanded', 'true'); input.focus(); };
    toggle.addEventListener('click', () => panel.classList.contains('active') ? close() : open()); closeButton.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('active')) close(); });
    const add = (text, type) => { const row = document.createElement('div'); row.className = `message ${type}-message`; const content = document.createElement('div'); content.className = 'message-content'; content.textContent = text; row.append(content); messages.append(row); messages.scrollTop = messages.scrollHeight; };
    const reply = text => /price|cost|budget|rate/i.test(text) ? 'Complete home interior packages start from ₹1.5 lakh. The final quote depends on the rooms, materials and scope.' : /contact|phone|call|whatsapp|email/i.test(text) ? 'Call +91 9059072432, WhatsApp +91 7981058016, or email lokeshgadhi4@gmail.com.' : /service|kitchen|wardrobe|tv|dining/i.test(text) ? 'We design modular kitchens, wardrobes, TV units, dining areas and complete home interiors across Hyderabad.' : 'Tell me which rooms you are planning and your Hyderabad locality, and I can point you to the most relevant service.';
    const submit = () => { const text = input.value.trim(); if (!text) return; add(text, 'user'); input.value = ''; setTimeout(() => add(reply(text), 'bot'), reducedMotion.matches ? 0 : 300); };
    const quick = document.createElement('div'); quick.className = 'chatbot-quick-actions';
    ['Pricing','Complete home','Modular kitchen','Contact'].forEach(text => { const button = document.createElement('button'); button.type = 'button'; button.textContent = text; button.addEventListener('click', () => { input.value = text; submit(); }); quick.append(button); });
    messages.after(quick);
    send.addEventListener('click', submit); input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  }

  function particles() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || reducedMotion.matches || typeof window.THREE === 'undefined') { canvas?.remove(); return; }
    const test = document.createElement('canvas'); if (!test.getContext('webgl2') && !test.getContext('webgl')) { canvas.remove(); return; }
    let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }); } catch (_) { canvas.remove(); return; }
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100); camera.position.z = 4; let frame = 0;
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); const points = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xd4af37, size: 0.025 })); scene.add(points);
    const animate = () => { if (document.hidden) return; frame = requestAnimationFrame(animate); points.rotation.y += 0.001; renderer.render(scene, camera); }; animate();
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else animate(); });
  }

  const hideLoader = () => { const loader = document.querySelector('.page-loader'); if (!loader) return; loader.classList.add('hidden'); setTimeout(() => loader.remove(), reducedMotion.matches ? 0 : 500); };
  document.addEventListener('DOMContentLoaded', () => [['navigation',navigation],['anchors',anchors],['comparison',comparison],['estimator',estimator],['forms',forms],['tracking',tracking],['gallery',designGallery],['client stories',clientStories],['assistant',chatbot],['particles',particles]].forEach(([name, fn]) => safely(name, fn)));
  addEventListener('load', hideLoader, { once: true }); setTimeout(hideLoader, 3000);
})();
