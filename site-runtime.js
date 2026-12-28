(() => {
  'use strict';

  const canonical = document.querySelector('link[rel="canonical"]');
  const robots = document.querySelector('meta[name="robots"]');
  if (!canonical || !robots) return;
  if (robots.content.toLowerCase().includes('noindex')) return;

  try {
    const productionHost = new URL(canonical.href).hostname.replace(/^www\./, '');
    const currentHost = location.hostname.replace(/^www\./, '');
    robots.content = currentHost === productionHost ? 'index, follow' : 'noindex, nofollow';
  } catch (_) {
    robots.content = 'noindex, nofollow';
  }
})();
