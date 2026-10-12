const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const siteUrl = String(config.siteUrl || '').replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/i.test(siteUrl)) throw new Error('site.config.json contains an invalid HTTPS siteUrl.');

const htmlFiles = fs.readdirSync(root).filter(file => file.endsWith('.html'));
const replacements = [
  [/(<link\s+rel="canonical"\s+href=")https:\/\/[^/"#]+/gi, `$1${siteUrl}`],
  [/(<meta\s+property="og:url"\s+content=")https:\/\/[^/"#]+/gi, `$1${siteUrl}`],
  [/(<meta\s+property="og:image"\s+content=")https:\/\/[^/"#]+/gi, `$1${siteUrl}`],
  [/(<meta\s+property="og:image:secure_url"\s+content=")https:\/\/[^/"#]+/gi, `$1${siteUrl}`],
  [/(<meta\s+name="twitter:image"\s+content=")https:\/\/[^/"#]+/gi, `$1${siteUrl}`],
  [/("(?:url|image)"\s*:\s*")https:\/\/[^/"#]+/gi, `$1${siteUrl}`]
];

for (const file of htmlFiles) {
  const filePath = path.join(root, file);
  let html = fs.readFileSync(filePath, 'utf8');
  for (const [pattern, replacement] of replacements) html = html.replace(pattern, replacement);
  if (!/<meta\s+property="og:site_name"/i.test(html)) html = html.replace(/(<meta\s+property="og:title"[^>]*>)/i, `<meta property="og:site_name" content="${config.siteName}">\n    $1`);
  if (!/<meta\s+property="og:image:secure_url"/i.test(html)) html = html.replace(/(<meta\s+property="og:image"\s+content="[^"]+">)/i, `$1\n    <meta property="og:image:secure_url" content="${siteUrl}${config.defaultImage}">`);
  if (!/<meta\s+property="og:image:alt"/i.test(html)) html = html.replace(/(<meta\s+property="og:image:type"[^>]*>)/i, `$1\n    <meta property="og:image:alt" content="${config.siteName} home interior design in Hyderabad">`);
  if (!/<meta\s+name="twitter:image:alt"/i.test(html)) html = html.replace(/(<meta\s+name="twitter:image"[^>]*>)/i, `$1\n    <meta name="twitter:image:alt" content="${config.siteName} home interior design in Hyderabad">`);
  if (!/site-runtime\.js/i.test(html)) html = html.replace(/<\/head>/i, '    <script src="/site-runtime.js"></script>\n</head>');
  fs.writeFileSync(filePath, html);
}

const sitemapPath = path.join(root, 'sitemap.xml');
fs.writeFileSync(sitemapPath, fs.readFileSync(sitemapPath, 'utf8').replace(/(<loc>)https:\/\/[^/<]+/gi, `$1${siteUrl}`));

const robotsPath = path.join(root, 'robots.txt');
fs.writeFileSync(robotsPath, fs.readFileSync(robotsPath, 'utf8').replace(/(Sitemap:\s*)https:\/\/[^/\s]+/i, `$1${siteUrl}`));

console.log(`Synchronized ${htmlFiles.length} HTML pages, sitemap.xml and robots.txt to ${siteUrl}.`);
