/* Micro-interactions: nghiêng thẻ theo vị trí con trỏ */
import { $$, env, clamp } from './utils.js';

const fxEnabled = () => env.finePointer && !env.reducedMotion;

/* ——— Tilt 3D + glare ——— */
export function initTilt(root = document) {
  if (!fxEnabled()) return;
  $$('[data-tilt]', root).forEach((el) => {
    if (el.__tilt) return;
    el.__tilt = true;
    const max = parseFloat(el.dataset.tilt) || 8;
    let raf = 0, last;
    const apply = () => {
      raf = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const px = clamp((last.clientX - r.left) / r.width, 0, 1);
      const py = clamp((last.clientY - r.top) / r.height, 0, 1);
      el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') el.classList.add('is-tilting'); });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    el.addEventListener('pointerleave', () => { last = null; el.classList.remove('is-tilting'); el.style.transform = ''; });
  });
}
