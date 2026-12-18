// Puts src/ together into dist/: one index.html, style.css, app.js and ru.js.
import { copyFileSync, globSync, mkdirSync, readFileSync, rmSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => readFileSync(`src/${path}`, 'utf8').trimEnd();
const json = path => JSON.parse(read(path));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const images = html => html.replace(/<!-- image: (\S+) -->/g, (_, path) => read(`images/${path}`));

// must give the same key as norm() and hash() in src/js/translate.js
const key = text => {
  const s = text.replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};

async function build() {
  const listed = Object.entries(json('outline.json')).flatMap(([group, ids]) => ids.map(id => ({ group, id, path: `sections/${slug(group)}/${id}.html` })));
  const lost = globSync('sections/*/*.html', { cwd: 'src' }).filter(f => !listed.some(s => s.path === f.replaceAll('\\', '/')));
  if (lost.length) throw new Error(`Not in src/outline.json: ${lost.join(', ')}`);

  const sections = listed.map(({ group, id, path }) => {
    const html = read(path);
    if (!html.startsWith(`<section class="topic" id="${id}"`) || !html.includes(`data-group="${group.replace('&', '&amp;')}"`) && !html.includes(`data-group="${group}"`)) {
      throw new Error(`${path}: the id and data-group must match src/outline.json`);
    }
    return html;
  });

  const ru = {};
  for (const file of globSync('i18n/ru/*.json', { cwd: 'src' })) {
    for (const [en, text] of Object.entries(json(file))) {
      const k = key(en);
      if (k in ru && ru[k] !== text) throw new Error(`${file}: "${en}" has two different translations. Keep one, in common.json`);
      ru[k] = text;
    }
  }

  rmSync('dist', { recursive: true, force: true });
  mkdirSync('dist');
  writeFileSync('dist/index.html', images(read('index.html').replace('<!-- sections -->', () => sections.join('\n\n'))) + '\n');
  writeFileSync('dist/ru.js', `window.handbookRu=${JSON.stringify(ru)}\n`);
  copyFileSync('src/images/favicon.svg', 'dist/favicon.svg');
  copyFileSync('src/files/coding-tasks.pdf', 'dist/coding-tasks.pdf');
  await esbuild.build({ entryPoints: { app: 'src/js/main.js', style: 'src/css/main.css' }, outdir: 'dist', bundle: true, minify: true, sourcemap: true, charset: 'utf8' });
  console.log(`dist/ is ready: ${sections.length} sections, ${Object.keys(ru).length} Russian texts`);
}

await build();

if (process.argv.includes('--watch')) {
  let timer;
  watch('src', { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch(e => console.error(e.message)), 100);
  });
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.map': 'application/json', '.pdf': 'application/pdf' };
  createServer((req, res) => {
    const file = req.url.split('?')[0].slice(1) || 'index.html';
    if (!/^[\w-]+(\.[\w]+)+$/.test(file)) return res.writeHead(404).end();   // dist/ has no folders
    let body;
    try { body = readFileSync(`dist/${file}`); } catch { return res.writeHead(404).end(); }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'text/plain' }).end(body);
  }).listen(5173, 'localhost', () => console.log('http://localhost:5173'));
}
