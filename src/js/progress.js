import { DAY, boxes, load, sections } from './page.js';
import { links, renderNav } from './navigation.js';
import { quizMissedSections } from './quiz.js';
import { lang, t } from './ui-text.js';

const KEY = 'fe-prep-progress', RKEY = 'fe-prep-reviews';       // never rename: readers would lose their progress
const saved = load(KEY);
export const reviews = load(RKEY);

export const update = () => {
  const done = boxes.filter(b => b.checked).length;
  const pct = Math.round(done / boxes.length * 100);
  let complete = 0, next = null;
  sections.forEach(s => {
    const own = [...s.querySelectorAll('.check input')];
    const a = links.get(s.id);
    if (!own.length) { a.querySelector('.mini')?.remove(); return; }
    const d = own.filter(b => b.checked).length;
    a.querySelector('.count').textContent = `${d}/${own.length}`;
    a.querySelector('.mini i').style.width = (d / own.length * 100) + '%';
    a.querySelector('.mini').hidden = !d;
    a.classList.toggle('done', d === own.length);
    if (d === own.length) complete++; else if (!next) next = s;
  });
  document.querySelectorAll('.task-index [data-level]').forEach(level => {
    const tasks = [...level.querySelectorAll('li')];
    tasks.forEach(li => li.classList.toggle('done', document.querySelector(li.firstElementChild.hash).closest('.task').querySelector('input').checked));
    level.querySelector('[data-dyn]').textContent = `${tasks.filter(li => li.matches('.done')).length}/${tasks.length}`;
  });
  document.getElementById('pct').textContent = pct + '%';
  document.getElementById('pct-bar').style.width = pct + '%';
  document.getElementById('dash-pct').textContent = pct + '%';
  document.getElementById('dash-bar').style.width = pct + '%';
  document.getElementById('dash-count').textContent = t('topics', done, boxes.length);
  document.getElementById('dash-sections').textContent = complete;
  const nextLink = document.getElementById('next');
  if (next) { nextLink.href = '#' + next.id; document.getElementById('next-name').textContent = next.dataset.title; }
  else { nextLink.href = '#architecture'; document.getElementById('next-name').textContent = t('allDone'); }
  renderNav();
};
boxes.forEach(b => {
  b.checked = !!saved[b.id];
  b.addEventListener('change', () => { saved[b.id] = b.checked; localStorage.setItem(KEY, JSON.stringify(saved)); update(); });
});

// Reviews and weak spots
const fmt = ts => new Date(ts).toLocaleDateString(lang === 'ru' ? 'ru-RU' : undefined, { day: 'numeric', month: 'short' });
export const renderReviews = () => {
  let total = 0;
  document.querySelectorAll('.review').forEach(el => {
    const id = el.dataset.review, r = reviews[id] || [];
    total += r.length;
    const status = r.length ? t('reviewed', r.length, fmt(r[r.length - 1])) : t('notReviewed');
    el.innerHTML = `<button class="btn primary" type="button"><svg class="i"><use href="#i-refresh"/></svg>${t('markReviewed')}</button><span>${status}</span>`;
    el.querySelector('button').onclick = () => {
      const list = reviews[id] || (reviews[id] = []);
      // shortcut: one review per day counts, extra clicks the same day are ignored
      if (!list.length || Date.now() - list[list.length - 1] > DAY / 2) list.push(Date.now());
      localStorage.setItem(RKEY, JSON.stringify(reviews)); renderReviews();
    };
  });
  const missed = [...quizMissedSections()];
  document.getElementById('due').innerHTML = missed.length
    ? missed.map(s => `<a class="chip due" href="#${s.id}" title="${t('quizChipTitle')}">${s.dataset.title}</a>`).join('')
    : `<p class="empty">${t('nothingDue')}</p>`;
  document.getElementById('dash-reviews').textContent = total;
};
