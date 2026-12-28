import { DAY, sections } from './page.js';
import { lang, t } from './ui-text.js';

// Contents of long sections, previous and next
const tocs = [];
sections.forEach((s, i) => {
  const heads = [...s.querySelectorAll('h3')].filter(h => !h.closest('details, .videos'));
  if (heads.length > 3 && !s.querySelector('.subnav, .task-index')) {
    heads.forEach((h, n) => { h.id ||= `${s.id}-h${n + 1}`; });
    const toc = document.createElement('nav');
    toc.className = 'subnav auto';
    toc.innerHTML = heads.map(h => `<a href="#${h.id}"></a>`).join('');
    (s.querySelector('.checks') || s.querySelector('.topic-head')).after(toc);
    tocs.push([toc, heads]);
  }
  const prev = sections[i - 1], next = sections[i + 1];
  s.insertAdjacentHTML('afterend', `<nav class="pager">${prev ? `<a href="#${prev.id}" data-to="prev"></a>` : ''}${next ? `<a href="#${next.id}" data-to="next"></a>` : ''}</nav>`);
});
// On phones the rows of a wide table become cards: each cell shows the name of its column
const cards = [...document.querySelectorAll('.topic table')].filter(x => x.tHead?.rows[0].cells.length > 2 && !x.querySelector('[rowspan], [colspan]'));
cards.forEach(x => x.classList.add('cards'));
export const renderReading = () => {
  cards.forEach(x => {
    const names = [...x.tHead.rows[0].cells].map(c => c.textContent);
    [...x.tBodies].flatMap(b => [...b.rows]).forEach(r => [...r.cells].forEach((c, i) => { c.dataset.label = names[i] ?? ''; }));
  });
  tocs.forEach(([toc, heads]) => {
    toc.setAttribute('aria-label', t('onPage'));
    heads.forEach((h, n) => { toc.children[n].textContent = h.textContent; });
  });
  document.querySelectorAll('.pager a').forEach(a => {
    a.innerHTML = `<small>${t(a.dataset.to)}</small>${document.getElementById(a.hash.slice(1)).dataset.title}`;
  });
};
export const renderChecked = () => document.querySelectorAll('.checked').forEach(c => {
  const d = new Date(c.dataset.checked), old = Date.now() - d > 183 * DAY;
  c.classList.toggle('old', old);
  c.querySelector('time').textContent = t(old ? 'checkedOld' : 'checked', d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', { month: 'long', year: 'numeric' }));
});
// mark the part being read, and keep headings clear of the sticky contents
const barSize = new ResizeObserver(es => es.forEach(({ target: bar }) => {
  if (!bar.offsetHeight) return;                      // in a closed section
  const tall = bar.offsetHeight > 100;                // three rows or more would cover the text: don't stick
  bar.classList.toggle('tall', tall);
  bar.parentElement.style.setProperty('--sub', tall ? '0px' : bar.offsetHeight + 'px');
}));
document.querySelectorAll('.subnav').forEach(bar => {
  barSize.observe(bar);
  const parts = [...bar.querySelectorAll('a')].map(a => [a, document.getElementById(a.hash.slice(1))]);
  const seen = new IntersectionObserver(() => {
    const now = parts.findLast(([, h]) => h.getBoundingClientRect().top < innerHeight * .4);
    parts.forEach(p => p === now ? p[0].setAttribute('aria-current', 'true') : p[0].removeAttribute('aria-current'));
    if (now && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = now[0].offsetLeft - bar.clientWidth / 3;
  }, { rootMargin: '0px 0px -60% 0px' });
  parts.forEach(([, h]) => seen.observe(h));
});
