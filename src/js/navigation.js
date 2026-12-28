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

// On phones and tablets one section is open at a time: all of them together would be 900 screens
const narrow = matchMedia('screen and (max-width: 960px)'), places = new Map();
let opened = null;
const open = s => {
  opened?.classList.remove('open'); s?.classList.add('open');
  opened = s;
  document.body.classList.toggle('reading', !!s);
};
export const reveal = el => {                           // call before scrolling to el
  const s = el?.closest('section.topic') ?? null;
  if (s === opened) return false;
  places.set(opened, scrollY);
  open(s);
  if (narrow.matches) scrollTo({ top: 0, behavior: 'instant' });
  return true;
};
const target = () => document.getElementById(decodeURIComponent(location.hash.slice(1)));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !(e.ctrlKey || e.metaKey || e.shiftKey)) reveal(document.getElementById(a.hash.slice(1)));
}, true);
addEventListener('popstate', () => {                    // Back returns to the place you left
  if (!reveal(target()) || !narrow.matches) return;
  const top = places.get(opened);
  setTimeout(() => { if (top == null) target()?.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top, behavior: 'instant' }); });
});
reveal(target());

// The section on screen. Its group opens by itself and closes again when you leave it; groups you opened stay open.
let current = null;
const here = document.getElementById('here'), last = document.getElementById('last'), openedForYou = new Set();
const LAST = 'fe-prep-last';
const renderHere = () => {
  const seen = document.getElementById(localStorage.getItem(LAST));
  last.hidden = !seen;
  if (seen) { last.href = '#' + seen.id; last.textContent = `${t('last')}: ${seen.dataset.title}`; }
  document.getElementById('home').toggleAttribute('aria-current', !current);
  here.href = '#' + (current?.id ?? 'top');
  here.firstElementChild.textContent = current ? groupTitle(current.dataset.group) : '';
  here.lastElementChild.textContent = current?.dataset.title ?? t('title');
};
const show = s => {
  const moved = s && s.dataset.group !== current?.dataset.group;
  current = s;
  if (s) localStorage.setItem(LAST, s.id);
  if (!narrow.matches) open(s);                         // so a narrower window shows the same section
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
  center();
};
const center = () => {
  if (!current) return;
  const row = groupOf(current).open ? links.get(current.id) : groupOf(current).firstElementChild;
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

// The bar at the bottom and the drawer on small screens
const menuBtn = document.querySelector('.menu-btn'), q = document.getElementById('q');
const drawer = on => { document.body.classList.toggle('nav-open', on); menuBtn.setAttribute('aria-expanded', on); };
export const closeNav = () => drawer(false);
menuBtn.addEventListener('click', () => {
  if (q.value) { q.value = ''; q.dispatchEvent(new Event('input')); }     // the list of sections, not old results
  drawer(!document.body.classList.contains('nav-open'));
  center();
});
document.getElementById('find').addEventListener('click', () => { drawer(true); q.focus(); });
document.querySelectorAll('#home, .tabs [data-quiz-open], main').forEach(x => x.addEventListener('click', closeNav));
document.querySelector('.side').addEventListener('click', e => { if (e.target.closest('#nav a, .brand')) closeNav(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeNav(); menuBtn.focus(); } });
