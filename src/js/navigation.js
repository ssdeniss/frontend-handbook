import { sections } from './page.js';
import { UI, lang, t } from './ui-text.js';

// The list of sections: groups that open and close
export const nav = document.getElementById('nav');
export const links = new Map();
const groups = new Map(), groupOf = s => groups.get(s.dataset.group);
sections.forEach(s => {
  if (!groupOf(s)) {
    const g = document.createElement('details');
    g.innerHTML = '<summary><span class="nav-title"></span><span class="count"></span></summary>';
    nav.append(g);
    groups.set(s.dataset.group, g);
  }
  const a = document.createElement('a');
  a.href = '#' + s.id;
  a.innerHTML = `<span class="nav-title">${s.dataset.title}</span><span class="count"></span><span class="mini"><i></i></span>`;
  groupOf(s).append(a);
  links.set(s.id, a);
});
const groupTitle = name => UI[lang].groups[name] ?? name;

// The section on screen. Its group opens by itself and closes again when you leave it; groups you opened stay open.
let current = null;
const here = document.getElementById('here'), openedForYou = new Set();
const renderHere = () => {
  here.href = '#' + (current?.id ?? 'top');
  here.firstElementChild.textContent = current ? groupTitle(current.dataset.group) : '';
  here.lastElementChild.textContent = current?.dataset.title ?? t('title');
};
const show = s => {
  const moved = s && s.dataset.group !== current?.dataset.group;
  current = s;
  renderHere();
  links.forEach((a, id) => {
    a.classList.toggle('active', id === s?.id);
    if (id === s?.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  if (!s) return;
  const g = groupOf(s), pointed = nav.matches(':hover');
  if (moved && !g.open) { g.open = true; openedForYou.add(g); }
  if (pointed) return;                                  // don't move the list under the pointer
  openedForYou.forEach(x => { if (x !== g) { x.open = false; openedForYou.delete(x); } });
  const row = g.open ? links.get(s.id) : g.firstElementChild;
  nav.scrollTop = row.offsetTop - nav.offsetTop - nav.clientHeight / 2;
};
nav.addEventListener('click', e => { const g = e.target.closest('summary')?.parentElement; if (g) openedForYou.delete(g); });
let timer;
const io = new IntersectionObserver(entries => {
  const now = entries.findLast(en => en.isIntersecting)?.target;
  if (!now) return;
  clearTimeout(timer);                                  // a jump scrolls past many sections: wait for the last one
  timer = setTimeout(show, 120, now.matches('section.topic') ? now : null);
}, { rootMargin: '-30% 0px -65% 0px' });
document.querySelectorAll('#top, .dash, #map, section.topic').forEach(el => io.observe(el));

// Group names and progress, and the same list on the first screen
export const renderNav = () => {
  const rows = document.getElementById('map-rows');
  rows.replaceChildren(...[...groups].map(([name, g]) => {
    const own = [...g.querySelectorAll('a')], counts = own.map(a => a.querySelector('.count').textContent.split('/').map(Number)).filter(c => c.length > 1);
    const done = counts.reduce((n, c) => n + c[0], 0), all = counts.reduce((n, c) => n + c[1], 0);
    const [title, count] = g.firstElementChild.children;
    title.textContent = groupTitle(name);
    count.textContent = all ? `${done}/${all}` : '';
    if (all) count.title = t('of', done, all);
    g.classList.toggle('done', all > 0 && done === all);
    const row = document.createElement('div'), head = document.createElement('h3'), list = document.createElement('ul');
    head.textContent = title.textContent;
    list.append(...own.map(a => {
      const li = document.createElement('li'), link = document.createElement('a');
      link.className = 'chip'; link.href = a.hash; link.textContent = a.firstElementChild.textContent;
      link.classList.toggle('done', a.matches('.done'));
      li.append(link);
      return li;
    }));
    row.append(head, list);
    return row;
  }));
  renderHere();
};

// The drawer on small screens
export const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menuBtn.setAttribute('aria-expanded', open);
});
document.getElementById('find').addEventListener('click', () => {
  document.body.classList.add('nav-open'); menuBtn.setAttribute('aria-expanded', true);
  document.getElementById('q').focus();
});
export const closeNav = () => { document.body.classList.remove('nav-open'); menuBtn.setAttribute('aria-expanded', false); };
document.querySelector('.side').addEventListener('click', e => { if (e.target.closest('#nav a, .brand')) closeNav(); });
document.querySelector('main').addEventListener('click', closeNav);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeNav(); menuBtn.focus(); } });
