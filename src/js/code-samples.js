import { t } from './ui-text.js';

// Syntax highlighting and copy buttons
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RE = /((?<![:\\])\/\/.*$|\/\*[^]*?\*\/|(?<=\s)# .*$)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(const|let|var|function|return|if|else|for|of|in|new|class|extends|interface|type|export|import|from|async|await|throw|switch|case|default|this|private|abstract|implements|keyof|infer|typeof|super|get|set)\b|\b(string|number|boolean|void|null|undefined|true|false|never|unknown|any)\b|\b(\d+(?:\.\d+)?)\b/gm;
document.querySelectorAll('pre > code').forEach(code => {
  const src = code.textContent;
  let out = '', last = 0;
  src.replace(RE, (m, c, s, k, t, n, i) => {
    out += esc(src.slice(last, i));
    const cls = c ? 'tk-c' : s ? 'tk-s' : k ? 'tk-k' : t ? 'tk-t' : 'tk-n';
    out += `<span class="${cls}">${esc(m)}</span>`;
    last = i + m.length;
  });
  code.innerHTML = out + esc(src.slice(last));
  const btn = document.createElement('button');
  btn.className = 'copy'; btn.type = 'button'; btn.textContent = t('copy');
  btn.onclick = () => navigator.clipboard?.writeText(src).then(() => { btn.textContent = t('copied'); setTimeout(() => btn.textContent = t('copy'), 1200); });
  code.parentElement.appendChild(btn);
});
