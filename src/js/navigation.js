import { sections } from './page.js';

// The list of sections
export const nav = document.getElementById('nav');
let group = null;
export const links = new Map();
sections.forEach(s => {
  if (s.dataset.group !== group) {
    group = s.dataset.group;
    nav.insertAdjacentHTML('beforeend', `<div class="nav-group" data-group="${group}">${group}</div>`);
  }
  const a = document.createElement('a');
  a.href = '#' + s.id;
  a.innerHTML = `<span class="nav-title">${s.dataset.title}</span><span class="count"></span><span class="mini"><i></i></span>`;
  nav.appendChild(a);
  links.set(s.id, a);
});

// The section on screen
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) {
    links.forEach(a => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    const a = links.get(en.target.id);
    a.classList.add('active'); a.setAttribute('aria-current', 'true');
    if (!nav.matches(':hover')) nav.scrollTop = a.offsetTop - nav.offsetTop - nav.clientHeight / 2;
  }});
}, { rootMargin: '-30% 0px -65% 0px' });
sections.forEach(s => io.observe(s));

// The drawer on small screens
export const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menuBtn.setAttribute('aria-expanded', open);
});
export const closeNav = () => { document.body.classList.remove('nav-open'); menuBtn.setAttribute('aria-expanded', false); };
nav.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });
document.querySelector('main').addEventListener('click', closeNav);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { closeNav(); menuBtn.focus(); } });
