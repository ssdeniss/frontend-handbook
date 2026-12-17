import { t } from './ui-text.js';

// Show or hide all answers of a section
document.querySelectorAll('[data-toggle-all]').forEach(btn => {
  btn.addEventListener('click', () => {
    const qs = [...btn.closest('section').querySelectorAll('details.qa')];
    const open = !qs.every(d => d.open);
    qs.forEach(d => d.open = open);
    btn.lastChild.textContent = open ? t('hideAll') : t('showAll');
  });
});
