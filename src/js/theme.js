const root = document.documentElement;
export const themeBtn = document.getElementById('theme');
const setTheme = t => { root.dataset.theme = t; localStorage.setItem('fe-prep-theme', t);
  themeBtn.querySelector('use').setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon'); };
setTheme(localStorage.getItem('fe-prep-theme') || 'dark');
themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
