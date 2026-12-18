// Makes src/files/coding-tasks.pdf from the "Coding tasks" section: one page per task, one page per hint.
// Run it after changing that section: npm run pdf
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const section = readFileSync('src/sections/interview/coding-tasks.html', 'utf8');
const tasks = section.split('<article').slice(1).map((block, i) => ({
  n: i + 1,
  title: `${i + 1} · ${block.match(/<h3[^>]*>(.*?)<\/h3>/)[1]}`,
  level: block.match(/<span class="tag">(.*?)<\/span>/)[1],
  text: block.slice(block.indexOf('<ul'), block.indexOf('<div class="task-hints">')),
  hints: [...block.matchAll(/<summary>(.*?)<\/summary>(.*?)<\/details>/gs)].map(([, name, text]) => ({ name, text })),
}));
if (!tasks.length || tasks.some(t => t.hints.length !== 3)) throw new Error('Every task needs three hints');

const page = (id, html) => `<section id="${id}">${html}</section>`;
const html = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Coding tasks with hidden hints</title><style>
  @page { size: 240mm 150mm; margin: 14mm 16mm; }
  body { margin: 0; font: 14px/1.55 "Noto Sans", system-ui, sans-serif; color: #14231c; }
  section { break-after: page; } section:last-child { break-after: auto; }
  h1 { font-size: 27px; margin: 0 0 8px; } h2 { font-size: 21px; margin: 0 0 4px; }
  code { font: .88em "JetBrains Mono", monospace; background: #e8eeea; padding: 1px 5px; border-radius: 4px; }
  pre { background: #f4f7f5; border: 1px solid #d6e0da; border-radius: 8px; margin: 0; padding: 10px 14px; font-size: 12px; line-height: 1.5; white-space: pre-wrap; }
  pre code { background: none; padding: 0; font-size: inherit; }
  a { color: #067a4b; } .hint { color: #46574f; margin: 0 0 8px; }
  nav { display: flex; gap: 10px; margin-top: 18px; } nav a { border: 1px solid #067a4b; border-radius: 8px; padding: 6px 12px; text-decoration: none; font-weight: 600; }
  .task-what { list-style: none; padding: 0; margin: 0 0 12px; } .task-what li { margin: 4px 0; } ol { columns: 3; column-gap: 18px; padding-left: 0; list-style: none; font-size: 11.5px; line-height: 1.35; } ol li { margin-bottom: 9px; break-inside: avoid; } .big { font-size: 18px; }
</style>
${page('top', `<h1>Coding tasks with hidden hints</h1><p>${tasks.length} tasks from easy to hard. Each hint has its own page, so you only see the one you open: use the links, don't scroll.</p>
  <p>Do not change the input, and use no libraries.</p><ol>${tasks.map(t => `<li><a href="#t${t.n}">${t.title.replace(/\(.*?\)(?=<\/code>)/, '')}</a></li>`).join('')}</ol>`)}
${tasks.map(t => page(`t${t.n}`, `<h2>${t.title}</h2><p class="hint">${t.level}</p>${t.text}<nav>${t.hints.map((_, i) => `<a href="#t${t.n}h${i + 1}">Hint ${i + 1}</a>`).join('')}<a href="#top">All tasks</a></nav>`)).join('\n')}
${tasks.flatMap(t => t.hints.map((h, i) => page(`t${t.n}h${i + 1}`, `<p class="hint">${t.title}</p><h2>${h.name}</h2><div class="big">${h.text}</div>
  <nav><a href="#t${t.n}">Back to the task</a>${i < 2 ? `<a href="#t${t.n}h${i + 2}">Hint ${i + 2}</a>` : ''}</nav>`))).join('\n')}</html>`;

const dir = mkdtempSync(join(tmpdir(), 'handbook-pdf-'));
try {
  writeFileSync(join(dir, 'tasks.html'), html);
  execFileSync(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(dir, 'profile')}`,
    `--print-to-pdf=${resolve('src/files/coding-tasks.pdf')}`, pathToFileURL(join(dir, 'tasks.html')).href], { stdio: 'ignore', timeout: 60_000 });
} finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
console.log(`src/files/coding-tasks.pdf: ${tasks.length} tasks`);
