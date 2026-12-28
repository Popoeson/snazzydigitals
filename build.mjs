import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src';
const OUT = 'dist';
const read = (file) => fs.readFileSync(file, 'utf8');
const site = JSON.parse(read('data/site.json'));
const cases = JSON.parse(read('data/case-studies.json'));
const team = JSON.parse(read('data/team.json'));

if (process.env.LAUNCH === 'true' && [...cases, ...team].some((item) => item.sample)) {
  throw new Error('Replace the sample content before launch');
}

const badge = (item) => (item.sample ? '<span class="sample">Sample</span>' : '');
const card = (c) => `<a class="card tile" href="/case-studies/${c.slug}/" data-tags="${c.industry}|${c.service}">
<div class="media media--4x3"><img src="/img/${c.image}.webp" alt="" loading="lazy"></div>
<p>${c.industry} ${badge(c)}</p><h3>${c.title}</h3><p>${c.summary}</p></a>`;
const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2);
const teamCards = team.length
  ? team.map((m) => `<article class="card member">
<div class="media avatar"><span>${initials(m.name)}</span><img src="/img/${m.image}.webp" alt="${m.name}" loading="lazy"></div>
<h3>${m.name}</h3><p><strong>${m.role}</strong></p><p>${m.bio}</p>${badge(m)}</article>`).join('')
  : '<div class="card"><h3>Meet the team, coming soon</h3></div>';

const shared = { ...site, caseCards: cases.map(card).join(''), teamCards };
const fill = (html, values) =>
  html.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => (key in values ? values[key] : match));
const withPartials = (html) =>
  html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) =>
    withPartials(read(path.join(SRC, 'shared/partials', `${name}.html`))));

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const urls = [];
function writePage(route, source, values = {}) {
  let html = fill(withPartials(source), { ...shared, ...values });
  const url = `${site.siteUrl}/${route ? `${route}/` : ''}`;
  const hidden = ['404', 'thank-you'].includes(route);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? 'Snazzy Digital Techspace';
  let head = '<link rel="preload" href="/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>';
  if (!hidden) {
    urls.push(url);
    head += `<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.siteUrl}/img/hero.webp">`;
  }
  if (route === '' || route === 'about') {
    head += `<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Organization',
      name: 'Snazzy Digital Techspace', url: site.siteUrl,
      logo: `${site.siteUrl}/img/logo.png`, email: 'hello@snazzydigitals.com',
    })}</script>`;
  }
  html = html
    .replace('</head>', `${head}</head>`)
    .replace('<body>', '<body><a class="skip" href="#main">Skip to content</a>')
    .replace('<main', '<main id="main" tabindex="-1"');
  write(path.join(OUT, route, 'index.html'), html);
}

function buildPages(dir, route = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const isHome = route === '' && entry.name === 'home';
      buildPages(from, isHome ? '' : path.join(route, entry.name));
    } else if (entry.name === 'index.html') {
      writePage(route, read(from));
    } else {
      write(path.join(OUT, route, entry.name), fs.readFileSync(from));
    }
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
buildPages(path.join(SRC, 'pages'));

const template = path.join(SRC, 'templates/case-study');
cases.forEach((c, i) => {
  writePage(`case-studies/${c.slug}`, read(path.join(template, 'index.html')), {
    ...c,
    badge: badge(c),
    steps: c.steps.map((s, n) => `<li><strong>${s}</strong><div class="media"><img src="/img/${c.image}-step-${n + 1}.webp" alt="" loading="lazy"></div></li>`).join(''),
    results: c.results.map(([value, label]) => `<div class="card"><span class="metric">${value}</span>${label}</div>`).join(''),
    next: card(cases[(i + 1) % cases.length]),
  });
});

for (const file of ['style.css', 'script.js']) {
  write(path.join(OUT, 'case-study-assets', file), fs.readFileSync(path.join(template, file)));
}
fs.copyFileSync(path.join(OUT, '404/index.html'), path.join(OUT, '404.html'));
for (const folder of ['shared/css', 'shared/js', 'fonts', 'img', 'docs']) {
  const from = path.join(SRC, folder);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(OUT, folder), { recursive: true });
}
write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc></url>`).join('')}</urlset>`);
write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.siteUrl}/sitemap.xml\n`);
