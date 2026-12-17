import { enTitles, sections } from './page.js';
import { links, menuBtn, nav } from './navigation.js';
import { renderReviews, update } from './progress.js';
import { quiz, renderCard, renderScope } from './quiz.js';
import { renderChecked, renderReading } from './reading.js';
import { q, qClear, search } from './search.js';
import { themeBtn } from './theme.js';
import { LKEY, UI, t, useLang, lang } from './ui-text.js';

// Each text block is keyed by a hash of its English HTML; blocks without a Russian entry stay English.
const BLOCK = new Set(['DIV','P','UL','OL','LI','TABLE','THEAD','TBODY','TR','TD','TH','PRE','DETAILS','SUMMARY','FIGURE','FIGCAPTION','H1','H2','H3','H4','H5','SECTION','HEADER','NAV','ASIDE','MAIN','FORM','FIELDSET','LEGEND','DL','DT','DD','BLOCKQUOTE','DIALOG','SELECT','OPTION','LABEL']);
const SKIP = '#nav, #due, .review, #quiz-q, #quiz-ans, #quiz-section, #quiz-tally, #quiz-scope, script, style, pre, .count, .pager, .subnav.auto, [data-dyn]';
const CTL = 'input,select,textarea';
const norm = str => str.replace(/\s+/g, ' ').trim();
const hash = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const letters = str => /[A-Za-z]/.test(str);
const ownText = node => [...node.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.nodeType === 1 && !n.matches('svg,' + CTL) ? n.textContent : '').join('');
const units = [];
const addUnit = (node, kind, en) => units.push({ node, kind, en, key: hash(norm(en)) });
const collect = node => {
  if (node.matches(SKIP)) return;
  if (node.tagName === 'svg') {
    if (node.getAttribute('aria-label')) addUnit(node, 'attr', node.getAttribute('aria-label'));
    node.querySelectorAll('text').forEach(x => { if (letters(x.textContent)) addUnit(x, 'svg', x.innerHTML); });
    return;
  }
  const kids = [...node.children];
  // descend into containers, and into anything holding buttons or live values, so their listeners survive
  if (kids.some(k => BLOCK.has(k.tagName)) || node.querySelector('button, [data-dyn]')) { kids.forEach(collect); return; }
  if (!letters(ownText(node))) { kids.forEach(k => { if (k.tagName === 'svg') collect(k); }); return; }
  if (node.querySelector(CTL)) {
    const c = node.cloneNode(true); c.querySelectorAll(CTL).forEach(x => x.remove());
    addUnit(node, 'ctl', c.innerHTML);                 // labels with a checkbox: replace only the text, keep the input
  } else addUnit(node, 'html', node.innerHTML);
};
[document.querySelector('aside.side'), document.querySelector('main'), quiz].forEach(collect);
// a script and not fetch(), so the page also works when opened as a file
let loading;
const loadRussian = () => loading ??= new Promise((done, fail) => {
  const s = document.createElement('script');
  s.src = 'ru.js';
  s.onload = () => done(window.handbookRu);
  s.onerror = () => { loading = null; s.remove(); fail(new Error('Could not load ru.js')); };
  document.head.append(s);
});
let RU = {};
const setCtl = (node, html) => {
  [...node.childNodes].forEach(n => { if (!(n.nodeType === 1 && n.matches(CTL))) n.remove(); });
  node.insertAdjacentHTML('beforeend', html);
};
const langBtn = document.getElementById('lang');
let wanted;
export const setLang = async next => {
  wanted = next;
  if (next === 'ru') RU = await loadRussian();
  if (wanted !== next) return;                         // clicked again while loading
  useLang(next);
  localStorage.setItem(LKEY, lang);
  document.documentElement.lang = lang;
  units.forEach(u => {
    const v = lang === 'ru' && RU[u.key] != null ? RU[u.key] : u.en;
    if (u.kind === 'attr') u.node.setAttribute('aria-label', v);
    else if (u.kind === 'ctl') setCtl(u.node, v);
    else u.node.innerHTML = v;
  });
  sections.forEach(s => {
    const en = enTitles.get(s), v = lang === 'ru' ? RU[hash(norm(en))] ?? en : en;
    s.dataset.title = v; links.get(s.id).querySelector('.nav-title').textContent = v;
  });
  nav.querySelectorAll('.nav-group').forEach(g => { g.textContent = lang === 'ru' ? UI.ru.groups[g.dataset.group] || g.dataset.group : g.dataset.group; });
  document.title = t('title');
  if (q.value) search();
  qClear.setAttribute('aria-label', t('clear'));
  q.placeholder = t('search'); q.setAttribute('aria-label', t('search'));
  document.querySelector('[data-ui="overall"]').textContent = t('overall');
  menuBtn.setAttribute('aria-label', t('openNav')); themeBtn.setAttribute('aria-label', t('theme'));
  langBtn.textContent = t('langBtn'); langBtn.setAttribute('aria-label', t('langLabel')); langBtn.lang = t('langBtnLang');
  document.querySelectorAll('[data-toggle-all]').forEach(b => {
    const open = [...b.closest('section').querySelectorAll('details.qa')].every(d => d.open);
    b.lastChild.textContent = open ? t('hideAll') : t('showAll');
  });
  document.querySelectorAll('pre .copy').forEach(b => { b.textContent = t('copy'); });
  renderScope(); if (quiz.open) renderCard();
  update(); renderReviews(); renderReading(); renderChecked();
};
langBtn.addEventListener('click', () => setLang((wanted ?? lang) === 'ru' ? 'en' : 'ru').catch(e => { wanted = lang; console.error(e); }));
// used by test.mjs to find texts without a translation
window.prepI18nUnits = () => units.map(u => [u.key, u.kind, u.node.closest('section.topic')?.id || '', norm(u.en)])
  .concat([...enTitles].map(([s, en]) => [hash(norm(en)), 'title', s.id, norm(en)]));
