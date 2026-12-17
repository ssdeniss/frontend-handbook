// Live examples of the "DOM" section: the same code as in its text
const path = document.querySelector('.path'), log = path.querySelector('output');
const stop = path.querySelector('input');
let lines = [];
path.querySelectorAll('[data-box]').forEach(box => {
  const write = phase => e => {
    if (phase === 'capture' && box.dataset.box === 'outer') lines = [];   // a new click starts here
    lines.push(`${box.dataset.box} ${phase}`);
    log.textContent = lines.join(' → ');
    if (phase === 'bubble' && box.dataset.box === 'middle' && stop.checked) e.stopPropagation();
  };
  box.addEventListener('click', write('capture'), { capture: true });
  box.addEventListener('click', write('bubble'));
});

class StarRating extends HTMLElement {
  static observedAttributes = ['value'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>
        button { all: unset; cursor: pointer; font-size: 32px; padding: 0 4px; color: gray; }
        button[aria-pressed=true] { color: var(--star, orange); }
        button:focus-visible { outline: 3px solid; }
      </style>
      ${[1, 2, 3, 4, 5].map(n => `<button type="button" aria-label="${n} / 5">★</button>`).join('')}`;
    this.shadowRoot.addEventListener('click', e => {
      const n = [...this.shadowRoot.querySelectorAll('button')].indexOf(e.target) + 1;
      if (!n) return;
      this.value = n;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  get value() { return Number(this.getAttribute('value')); }
  set value(n) { this.setAttribute('value', n); }          // the attribute is the only source of truth

  attributeChangedCallback() {                             // runs for HTML, setAttribute and React alike
    this.shadowRoot.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i < this.value));
  }
}
customElements.define('star-rating', StarRating);

function makeDraggable(el) {
  let x = 0, y = 0;
  const move = (dx, dy) => { x += dx; y += dy; el.style.translate = `${x}px ${y}px`; };

  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId);      // keep getting events when the pointer leaves the element
    const stop = new AbortController();
    const { signal } = stop;
    el.addEventListener('pointermove', e => move(e.movementX, e.movementY), { signal });
    el.addEventListener('pointerup', () => stop.abort(), { signal });       // removes all three at once
    el.addEventListener('pointercancel', () => stop.abort(), { signal });
  });
  el.addEventListener('keydown', e => {     // dragging must also work without a mouse
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (step) { e.preventDefault(); move(...step); }
  });
}
makeDraggable(document.querySelector('.drag-me'));
