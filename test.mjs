// Opens dist/ in headless Chrome and checks what is easy to break while editing.
import { execFileSync } from 'node:child_process';
import { cpSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const inPage = async () => {
  const errors = window.testErrors, $ = s => [...document.querySelectorAll(s)];
  const ids = $('[id]').map(e => e.id);
  const out = {
    units: window.prepI18nUnits?.() ?? [],
    doubleIds: ids.filter((x, i) => ids.indexOf(x) !== i),
    deadLinks: $('a[href^="#"]').map(a => a.getAttribute('href').slice(1)).filter(x => x && !document.getElementById(x)),
    sections: $('section.topic').length,
    navLinks: $('#nav a').length,
    mapLinks: $('#map a').length,
    cards: $('details.qa:not(.ex)').length,
  };
  document.getElementById('q').value = 'closure';
  document.getElementById('q').dispatchEvent(new Event('input'));
  out.hits = $('#hits a').length;
  document.querySelector('[data-quiz-open]').click();
  document.getElementById('quiz-show').click();
  out.quiz = document.getElementById('quiz-ans').textContent.length;
  document.getElementById('quiz').close();
  const link = document.querySelector('#map a:last-child');
  link.click();                                          // on phones only the open section is on the page
  out.opened = document.querySelector(link.hash).offsetHeight;
  document.getElementById('lang').click();
  for (let i = 0; i < 100 && document.documentElement.lang !== 'ru'; i++) await new Promise(r => setTimeout(r, 50));
  out.russian = document.querySelector('h1').textContent;
  out.errors = errors;
  const pre = document.createElement('pre');
  pre.textContent = '@@' + encodeURIComponent(JSON.stringify(out)) + '@@';
  document.body.replaceChildren(pre);
};

const dir = mkdtempSync(join(tmpdir(), 'handbook-'));
let html;
try {
  cpSync('dist', dir, { recursive: true });
  const page = readFileSync('dist/index.html', 'utf8')
    .replace('<head>', '<head><script>window.testErrors=[];addEventListener("error",e=>testErrors.push(e.message));addEventListener("unhandledrejection",e=>testErrors.push(String(e.reason)))</script>')
    .replace('</body>', `<script>(${inPage})()</script></body>`);
  writeFileSync(join(dir, 'index.html'), page);
  html = execFileSync(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--disable-gpu', `--user-data-dir=${join(dir, 'profile')}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(join(dir, 'index.html')).href],
    { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'], timeout: 90_000 });
} finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }

const r = JSON.parse(decodeURIComponent(html.match(/@@(.*?)@@/s)?.[1] ?? '%7B%22errors%22%3A%5B%22The%20test%20script%20did%20not%20finish%22%5D%2C%22units%22%3A%5B%5D%7D'));
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const files = globSync('src/i18n/ru/*.json').map(f => [f, Object.keys(read(f))]);
const same = read('src/i18n/not-translated.json');
const known = new Set([...files.flatMap(([, texts]) => texts), ...same]);
const used = new Map(r.units.map(([, , section, text]) => [text, section || 'common']));

const problems = [
  ...r.errors.map(e => `Script error: ${e}`),
  ...(r.doubleIds ?? []).map(id => `The id "${id}" is used twice`),
  ...(r.deadLinks ?? []).map(id => `A link points to #${id}, which does not exist`),
  ...[...used].filter(([text]) => !known.has(text)).map(([text, section]) => `No translation, add it to src/i18n/ru/${section}.json: ${JSON.stringify(text)}`),
  ...files.flatMap(([f, texts]) => texts.filter(x => !used.has(x)).map(x => `${f}: not on the page any more: ${JSON.stringify(x)}`)),
  ...same.filter(x => !used.has(x)).map(x => `src/i18n/not-translated.json: not on the page any more: ${JSON.stringify(x)}`),
];
if (r.sections !== r.navLinks || !r.sections) problems.push(`${r.sections} sections, but ${r.navLinks} links in the navigation`);
if (r.mapLinks !== r.sections) problems.push(`${r.sections} sections, but ${r.mapLinks} links in "All sections"`);
if (!r.hits) problems.push('The search finds nothing for "closure"');
if (!r.opened) problems.push('A link does not open its section');
if (!r.quiz) problems.push('The quiz shows no answer');
if (!/[а-я]/i.test(r.russian ?? '')) problems.push('Switching to Russian does not work');

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`OK: ${r.sections} sections, ${r.cards} quiz cards, ${r.units.length} texts, no broken links, no missing translations`);
