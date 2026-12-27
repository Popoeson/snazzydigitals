import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src';
const OUT = 'dist';

// Replaces {{> name}} with src/shared/partials/name.html
const withPartials = (html) =>
  html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) =>
    withPartials(fs.readFileSync(path.join(SRC, 'shared/partials', `${name}.html`), 'utf8')));

// Each folder in src/pages becomes a URL; "home" becomes "/"
function buildPages(dir, route = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const isHome = route === '' && entry.name === 'home';
      buildPages(from, isHome ? '' : path.join(route, entry.name));
      continue;
    }
    const to = path.join(OUT, route, entry.name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (entry.name.endsWith('.html')) {
      fs.writeFileSync(to, withPartials(fs.readFileSync(from, 'utf8')));
    } else {
      fs.copyFileSync(from, to);
    }
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
buildPages(path.join(SRC, 'pages'));

for (const folder of ['shared/css', 'shared/js', 'fonts', 'img']) {
  const from = path.join(SRC, folder);
  if (fs.existsSync(from)) {
    fs.cpSync(from, path.join(OUT, folder), { recursive: true });
  }
}