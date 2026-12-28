import { t } from './ui-text.js';

// On a phone a wide diagram opens on the whole screen, turned sideways
const zoom = document.getElementById('zoom'), box = zoom.firstElementChild;
document.querySelectorAll('figure.diagram').forEach(figure => {
  const svg = figure.querySelector('svg');
  if (!svg) return;
  const btn = document.createElement('button');
  btn.className = 'btn full'; btn.type = 'button'; btn.dataset.dyn = ''; btn.dataset.t = 'fullScreen'; btn.textContent = t('fullScreen');
  btn.onclick = () => {
    const { width, height } = svg.viewBox.baseVal;
    zoom.style.setProperty('--ratio', width / height);
    zoom.classList.toggle('wide', width > height);
    box.replaceChildren(svg.cloneNode(true));
    zoom.showModal();
  };
  svg.after(btn);
});
zoom.addEventListener('click', () => zoom.close());
zoom.addEventListener('close', () => box.replaceChildren());
