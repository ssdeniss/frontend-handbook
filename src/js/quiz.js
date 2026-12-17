import { DAY, load, sections } from './page.js';
import { renderReviews, reviews } from './progress.js';
import { UI, lang, t } from './ui-text.js';

const QKEY = 'fe-prep-quiz';
const qstats = load(QKEY);
const pool = [];
sections.forEach(sec => sec.querySelectorAll('details.qa:not(.ex)').forEach((d, i) => {
  if (d.dataset.quiz === 'skip') return;
  pool.push({ id: `${sec.id}:${i}`, sec, summary: d.querySelector('summary'), ans: d.querySelector('.ans'), code: d.dataset.quiz === 'code' });
}));
const stripCopy = node => { const c = node.cloneNode(true); c.querySelectorAll('.copy').forEach(b => b.remove()); return c; };
export const quiz = document.getElementById('quiz');
const scope = document.getElementById('quiz-scope');
const el = id => document.getElementById(id);
const studied = sec => [...sec.querySelectorAll('.check input')].some(b => b.checked) || (reviews[sec.id] || []).length > 0;
const groups = [...new Set(sections.map(s => s.dataset.group))].filter(g => pool.some(q => q.sec.dataset.group === g));
export const renderScope = () => {
  const v = scope.value;
  scope.innerHTML = `<option value="studied">${t('scopeStudied')}</option><option value="missed">${t('scopeMissed')}</option><option value="all">${t('scopeAll')}</option>`
    + groups.map(g => `<option value="g:${g}">${UI[lang].groups[g] || g}</option>`).join('');
  if (v) scope.value = v;
};
renderScope();
let current = null, tally = { k: 0, a: 0 };
const inScope = q => {
  const v = scope.value;
  if (v === 'all') return true;
  if (v === 'missed') return qstats[q.id]?.r === 'a';
  if (v.startsWith('g:')) return q.sec.dataset.group === v.slice(2);
  return studied(q.sec);
};
const weight = q => {
  const st = qstats[q.id];
  if (!st) return 3;                                        // never seen
  if (st.r === 'a') return 6;                               // missed last time
  const days = (Date.now() - st.last) / DAY;
  return Math.min(3, 0.3 + days / 3);                       // known: comes back slowly
};
const pick = () => {
  const list = pool.filter(q => inScope(q) && q !== current);
  if (!list.length) return null;
  let r = Math.random() * list.reduce((t, q) => t + weight(q), 0);
  for (const q of list) { r -= weight(q); if (r <= 0) return q; }
  return list[list.length - 1];
};
const showCard = () => { current = pick(); renderCard(); };
export const renderCard = () => {
  el('quiz-ans').hidden = true; el('quiz-ans').innerHTML = '';
  el('quiz-show').hidden = false; el('quiz-knew').hidden = el('quiz-again').hidden = true;
  el('quiz-prompt').hidden = false;
  el('quiz-tally').textContent = t('tally', tally.k, tally.a);
  if (!current) {
    el('quiz-section').textContent = ''; el('quiz-prompt').hidden = true; el('quiz-show').hidden = true;
    el('quiz-q').textContent = scope.value === 'studied' ? t('noStudied') : t('nothingHere');
    return;
  }
  el('quiz-section').textContent = current.sec.dataset.title;
  el('quiz-section').href = '#' + current.sec.id;
  el('quiz-q').innerHTML = current.summary.innerHTML;
  const snippet = current.code && current.ans.querySelector('pre');   // output questions: the code is part of the question
  if (snippet) el('quiz-q').append(stripCopy(snippet));
};
const reveal = () => {
  if (!current || !el('quiz-ans').hidden) return;
  const copy = stripCopy(current.ans);
  if (current.code) copy.querySelector('pre')?.remove();            // already shown with the question
  el('quiz-ans').replaceChildren(...copy.childNodes);
  el('quiz-ans').hidden = false; el('quiz-prompt').hidden = true;
  el('quiz-show').hidden = true; el('quiz-knew').hidden = el('quiz-again').hidden = false;
  el('quiz-knew').focus();
};
const rate = r => {
  if (!current || el('quiz-ans').hidden) return;
  qstats[current.id] = { r, last: Date.now(), n: (qstats[current.id]?.n || 0) + 1 };
  localStorage.setItem(QKEY, JSON.stringify(qstats));
  tally[r]++; renderReviews(); showCard(); el('quiz-show').focus();
};
const openQuiz = () => {
  if (scope.value === 'studied' && !pool.some(q => studied(q.sec))) scope.value = 'all';
  tally = { k: 0, a: 0 }; showCard(); quiz.showModal(); el('quiz-show').focus();
};
document.querySelectorAll('[data-quiz-open]').forEach(b => b.addEventListener('click', openQuiz));
document.querySelector('[data-quiz-close]').addEventListener('click', () => quiz.close());
quiz.addEventListener('click', e => { if (e.target === quiz) quiz.close(); });
el('quiz-section').addEventListener('click', () => quiz.close());
el('quiz-show').addEventListener('click', reveal);
el('quiz-knew').addEventListener('click', () => rate('k'));
el('quiz-again').addEventListener('click', () => rate('a'));
el('quiz-skip').addEventListener('click', showCard);
scope.addEventListener('change', showCard);
quiz.addEventListener('keydown', e => {
  if (e.target.tagName === 'SELECT') return;
  if (e.key === ' ' && el('quiz-ans').hidden && current) { e.preventDefault(); reveal(); }
  else if (e.key === '1') rate('k');
  else if (e.key === '2') rate('a');
  else if (e.key === 'ArrowRight') showCard();
});
document.addEventListener('keydown', e => {
  if (e.key === 'q' && !quiz.open && !e.ctrlKey && !e.metaKey && !/input|textarea|select/i.test(document.activeElement.tagName)) openQuiz();
});
export function quizMissedSections() { return new Set(pool.filter(q => qstats[q.id]?.r === 'a').map(q => q.sec)); }
