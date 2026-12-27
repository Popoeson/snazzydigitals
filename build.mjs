import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src';
const OUT = 'dist';
const read = (file) => fs.readFileSync(file, 'utf8');
const cases = JSON.parse(read('data/case-studies.json'));

// Set LAUNCH=true in Vercel at launch so samples cannot go live
if (process.env.LAUNCH === 'true' && cases.some((c) => c.sample)) {
  throw new Error('Replace the sample case studies before launch');
}

const team = JSON.parse(read('data/team.json'));
if (process.env.LAUNCH === 'true' && team.some((m) => m.sample)) {
  throw new Error('Replace the sample team members before launch');
}
const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2);
const teamCards = team.length
  ? team.map((m) => `<article class="card member">
<div class="media avatar"><span>${initials(m.name)}</span><img src="/img/${m.image}.webp" alt="${m.name}" loading="lazy"></div>
<h3>${m.name}</h3><p><strong>${m.role}</strong></p><p>${m.bio}</p>
${m.sample ? '<span class="sample">Sample</span>' : ''}</article>`).join('')
  : '<div class="card"><h3>Meet the team, coming soon</h3></div>';

const badge = (c) => (c.sample ? '<span class="sample">Sample</span>' : '');
const card = (c) => `<a class="card tile" href="/case-studies/${c.slug}/" data-tags="${c.industry}|${c.service}">
<div class="media media--4x3"><img src="/img/${c.image}.webp" alt="" loading="lazy"></div>
<p>${c.industry} ${badge(c)}</p><h3>${c.title}</h3><p>${c.summary}</p></a>`;

const fill = (html, values) =>
  html.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => (key in values ? values[key] : match));
const withPartials = (html) =>
  html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) =>
    withPartials(read(path.join(SRC, 'shared/partials', `${name}.html`))));

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function buildPages(dir, route = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const isHome = route === '' && entry.name === 'home';
      buildPages(from, isHome ? '' : path.join(route, entry.name));
    } else if (entry.name.endsWith('.html')) {
            const html = fill(read(from), { caseCards: cases.map(card).join(''), teamCards });
      write(path.join(OUT, route, entry.name), withPartials(html));
    } else {
      write(path.join(OUT, route, entry.name), fs.readFileSync(from));
    }
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
buildPages(path.join(SRC, 'pages'));

const template = path.join(SRC, 'templates/case-study');
cases.forEach((c, i) => {
  const html = fill(read(path.join(template, 'index.html')), {
    ...c,
    badge: badge(c),
    steps: c.steps.map((s, n) => `<li><strong>${s}</strong><div class="media"><img src="/img/${c.image}-step-${n + 1}.webp" alt="" loading="lazy"></div></li>`).join(''),
    results: c.results.map(([value, label]) => `<div class="card"><span class="metric">${value}</span>${label}</div>`).join(''),
    next: card(cases[(i + 1) % cases.length]),
  });
  write(path.join(OUT, 'case-studies', c.slug, 'index.html'), withPartials(html));
});

for (const file of ['style.css', 'script.js']) {
  write(path.join(OUT, 'case-study-assets', file), fs.readFileSync(path.join(template, file)));
}
fs.copyFileSync(path.join(OUT, '404/index.html'), path.join(OUT, '404.html'));
for (const folder of ['shared/css', 'shared/js', 'fonts', 'img', 'docs']) {
  const from = path.join(SRC, folder);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(OUT, folder), { recursive: true });
}