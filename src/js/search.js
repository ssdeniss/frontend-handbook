import { enTitles, sections } from './page.js';
import { closeNav, nav, reveal } from './navigation.js';
import { lang, t } from './ui-text.js';

// Finds exact places in headings, questions, text and code
export const q = document.getElementById('q'), qClear = document.getElementById('q-clear');
const hits = document.getElementById('hits');
const MAX_HITS = 40, PLACES = 'h2, h3, h4, summary, p, li, tr, figcaption, .key, pre > code';
const plain = s => s.toLowerCase().replace(/ё/g, 'е');
const textOf = n => (n.tagName === 'TR' ? [...n.cells].map(c => c.textContent).join(' · ')
  : n.textContent.trim().slice(n.querySelector(':scope > .badge')?.textContent.length ?? 0)).trim();        // "3" of a numbered heading
// runs while the page is still English, so English terms also work in Russian
const places = sections.flatMap(sec => [...sec.querySelectorAll(PLACES)]
  .filter(n => !n.closest('.videos, .review, .qa-title, thead') && !n.matches('.solution > summary') && !n.querySelector(PLACES))
  .map(node => ({ node, sec, en: plain(textOf(node)), kind: { H2: 0, H3: 1, H4: 1, SUMMARY: 2, CODE: 4 }[node.tagName] ?? 3 })));
// cut word endings, so "closures" finds "closure" and «замыкания» finds «замыкание»
const stem = w => /^[а-я]{6,}$/.test(w) ? w.slice(0, -2) : w.length > 4 ? w.replace(/s$/, '') : w;
const letter = c => c && /[\p{L}\d]/u.test(c);
const distance = (hay, w) => {                            // 0: the whole word, 1: its beginning, 2: somewhere inside
  let best = 2;
  for (let i = hay.indexOf(w); i >= 0 && best; i = hay.indexOf(w, i + 1)) if (!letter(hay[i - 1])) best = letter(hay[i + w.length]) ? 1 : 0;
  return best;
};
let textLang;
export const search = () => {
  const words = [...new Set(plain(q.value).split(/\s+/).filter(Boolean).map(stem))], on = q.value.trim().length > 1;
  nav.hidden = on; hits.hidden = !on; qClear.hidden = !q.value;
  hits.replaceChildren(); hits.scrollTop = 0;
  const status = document.getElementById('hits-n');
  if (!on) { status.textContent = ''; return; }
  if (textLang !== lang) places.forEach(p => { p.text = textOf(p.node); p.low = plain(p.text); p.hay = lang === 'en' ? p.low : p.low + '\n' + p.en; });
  textLang = lang;
  const found = [];
  places.forEach(p => {
    const title = plain(p.sec.dataset.title + ' ' + enTitles.get(p.sec)), hay = p.kind ? p.hay : p.hay + ' ' + title;
    const own = words.filter(w => hay.includes(w));
    if (!own.length || !words.every(w => own.includes(w) || title.includes(w))) return;
    found.push({ ...p, score: p.kind * 3 + Math.max(...own.map(w => distance(hay, w))) + (own.length < words.length ? 4 : 0) });
  });
  found.sort((a, b) => a.score - b.score);
  status.textContent = t('found', found.length, MAX_HITS);
  const re = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/е/g, '[её]') + (/[а-я]$/.test(w) ? '[а-яё]{0,3}' : 's?')).join('|')})`, 'i');
  hits.append(...found.slice(0, MAX_HITS).map(p => {
    const word = words.toSorted((a, b) => b.length - a.length).find(w => p.low.includes(w)), pos = word ? p.low.indexOf(word) : 0;
    let from = 0, to = p.text.length;
    if (p.kind === 4) { from = p.text.lastIndexOf('\n', pos - 1) + 1; to = p.text.indexOf('\n', pos); if (to < 0) to = p.text.length; }
    else if (p.kind === 3 && pos > 50) from = p.text.indexOf(' ', pos - 45) + 1 || pos;
    if (from > pos) from = pos;
    const cut = (p.kind === 3 && from ? '… ' : '') + (p.kind ? p.text : p.sec.dataset.title).slice(from, Math.min(to, from + 130)).replace(/\s+/g, ' ').trim() + (to - from > 130 ? '…' : '');
    const li = document.createElement('li'), a = document.createElement('a'), line = document.createElement('span'), where = document.createElement('small');
    line.append(...cut.split(re).map((s, i) => { if (i % 2 === 0) return s; const m = document.createElement('mark'); m.textContent = s; return m; }));
    where.textContent = p.kind ? `${p.sec.dataset.title} · ${t('kinds')[p.kind]}` : t('kinds')[0];
    a.href = '#' + p.sec.id; a.classList.toggle('code', p.kind === 4); a.append(line, where); li.append(a);
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const part = p.kind === 4 ? p.text.slice(0, pos).split('\n').length / p.text.split('\n').length : 0;   // the right line of a long sample
      openPlace(p.kind === 4 ? p.node.parentElement : p.node, p.sec, part);
    };
    return li;
  }));
};
const openPlace = (node, sec, part) => {
  closeNav();
  for (let d = node.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  reveal(sec);
  history.pushState(null, '', '#' + sec.id);               // Back returns to where you were
  const box = node.getBoundingClientRect();
  scrollTo({ top: scrollY + box.top + box.height * part - innerHeight * .35, behavior: 'instant' });
  if (node.tagName !== 'SUMMARY') node.tabIndex = -1;
  node.focus({ preventScroll: true });
  const ring = { outline: '3px solid var(--accent)', outlineOffset: '4px' };
  node.animate([ring, { ...ring, offset: .6 }, { ...ring, outlineColor: 'transparent' }], 2500);
};
const clearSearch = () => { q.value = ''; search(); };
q.addEventListener('input', search);
qClear.addEventListener('click', () => { clearSearch(); q.focus(); });
document.querySelector('.side').addEventListener('keydown', e => {
  if (hits.hidden || !(e.target === q || hits.contains(e.target))) return;
  const all = [...hits.querySelectorAll('a')], i = all.indexOf(e.target);
  if (e.key === 'ArrowDown') { e.preventDefault(); all[i + 1]?.focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); (all[i - 1] ?? q).focus(); }
  if (e.key === 'Enter' && e.target === q) all[0]?.click();
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  if (e.key === 'Escape' && document.activeElement === q) { clearSearch(); q.blur(); }
  if (e.key === 'Escape' && hits.contains(document.activeElement)) { clearSearch(); q.focus(); }
});
