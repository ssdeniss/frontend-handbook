// Live examples of the "Modern CSS" section
CSS.paintWorklet?.addModule(URL.createObjectURL(new Blob([`
registerPaint('waves', class {
static inputProperties = ['--wave-count', '--wave-height', '--wave-color'];

paint(ctx, { width, height }, props) {
  const count = props.get('--wave-count').value;
  const size = props.get('--wave-height').value;
  ctx.fillStyle = props.get('--wave-color').toString();
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x++) {
    ctx.lineTo(x, height / 2 + Math.sin(x / width * count * 2 * Math.PI) * size);
  }
  ctx.lineTo(width, height);
  ctx.fill();
}
});
registerPaint('ripple', class {
static inputProperties = ['--ripple', '--ripple-x', '--ripple-y'];

paint(ctx, { width, height }, props) {
  const t = props.get('--ripple').value;          // 0 → 1 during the animation
  if (t === 0 || t === 1) return;
  ctx.globalAlpha = (1 - t) * 0.35;               // the label stays readable
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(props.get('--ripple-x').value, props.get('--ripple-y').value,
          Math.hypot(width, height) * t, 0, 2 * Math.PI);
  ctx.fill();
}
});`], { type: 'text/javascript' }))).catch(() => {});
document.querySelectorAll('.demo [data-set]').forEach(el => el.addEventListener('input', () =>
  el.closest('.demo').style.setProperty(el.dataset.set, el.value + (el.dataset.unit || ''))));
document.querySelector('.ripple-btn').addEventListener('click', e => {
  const b = e.currentTarget, kb = !e.detail;        // a key press has no position: start from the middle
  b.style.setProperty('--ripple-x', kb ? b.offsetWidth / 2 : e.offsetX);
  b.style.setProperty('--ripple-y', kb ? b.offsetHeight / 2 : e.offsetY);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate({ '--ripple': [0, 1] }, 600);
});
