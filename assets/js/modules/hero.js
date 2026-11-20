/* Hero: chòm sao Cự Giải, thẻ cung lật, đếm ngược sinh nhật, copy email, parallax chuột, intro */
import { $, h, env, copyText } from './utils.js';
import { toast } from './toast.js';

const NS = 'http://www.w3.org/2000/svg';
const S = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };

/* ——— Chòm sao Cự Giải (Cancer): ι – γ – δ – α, δ – β ——— */
const STARS = { iota: [196, 26, 2.4], gamma: [200, 104, 2], delta: [210, 150, 2.4], alpha: [262, 240, 2.2], beta: [140, 226, 2.8] };
const LINES = [['iota', 'gamma'], ['gamma', 'delta'], ['delta', 'alpha'], ['delta', 'beta']];

export function buildConstellation(svgEl) {
  if (!svgEl) return;
  const g = S('g', {});
  LINES.forEach(([a, b]) => {
    const [x1, y1] = STARS[a], [x2, y2] = STARS[b];
    g.append(S('line', { x1, y1, x2, y2, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 0, class: 'c-line' }));
  });
  Object.values(STARS).forEach(([x, y, r]) => {
    const s = S('g', { class: 'c-star' });
    s.append(S('circle', { cx: x, cy: y, r: r * 3.2, class: 'c-halo' }), S('circle', { cx: x, cy: y, r }));
    g.append(s);
  });
  // vài ngôi sao phụ mờ
  [[130, 70, .8], [300, 90, .7], [176, 180, .6], [320, 190, .9], [90, 140, .6], [240, 286, .7]].forEach(([x, y, r]) => g.append(S('circle', { cx: x, cy: y, r, opacity: .5 })));
  const label = S('text', { x: 200, y: 278, 'text-anchor': 'middle' });
  label.textContent = 'CANCER · CỰ GIẢI';
  g.append(label);
  svgEl.append(g);
}

/* ——— Thẻ cung hoàng đạo lật (hover/tap/focus) ——— */
function initZodiac() {
  const z = $('#zodiac');
  if (!z) return;
  const btn = $('.zodiac__btn', z);
  const set = (open) => { z.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
  if (env.finePointer) {
    z.addEventListener('pointerenter', () => set(true));
    z.addEventListener('pointerleave', () => set(false));
  }
  btn.addEventListener('click', () => set(!z.classList.contains('is-open')));
  btn.addEventListener('blur', () => set(false));
  btn.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  document.addEventListener('pointerdown', (e) => { if (!z.contains(e.target)) set(false); });
}

/* ——— Đếm ngược sinh nhật ——— */
function initCountdown(profile) {
  const el = $('#hero-countdown');
  const [, m, d] = profile.birthday.split('-').map(Number);
  const nick = profile.nickname;
  const render = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getMonth() + 1 === m && now.getDate() === d) {
      el.classList.add('is-birthday');
      el.textContent = `Hôm nay là sinh nhật ${nick} 🎂`;
      const k = `hub:confetti:${now.getFullYear()}`;
      let seen = false;
      try { seen = !!sessionStorage.getItem(k); sessionStorage.setItem(k, '1'); } catch { /* bị chặn storage */ }
      if (!seen) setTimeout(confetti, 1600);
      return;
    }
    let next = new Date(now.getFullYear(), m - 1, d);
    if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d);
    const days = Math.round((next - today) / 86400000);
    el.classList.remove('is-birthday');
    el.replaceChildren('Còn ', h('b', { text: days }), ` ngày nữa là sinh nhật ${nick}`);
  };
  render();
  // cập nhật khi qua nửa đêm
  const now = new Date();
  const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now + 1000;
  setTimeout(() => { render(); setInterval(render, 86400000); }, msToMidnight);
}

export function confetti() {
  if (env.reducedMotion) return;
  const c = h('canvas', { class: 'confetti', 'aria-hidden': 'true' });
  document.body.append(c);
  const ctx = c.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const colors = ['#E8C27A', '#F3DDAB', '#EDE9E3', '#9C7FCB', '#F2B45A'];
  const n = env.mobile ? 70 : 130;
  const parts = Array.from({ length: n }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * innerWidth * 0.3, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 4, r: 3 + Math.random() * 4,
    rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  (function frame(t) {
    const life = (t - t0) / 3200;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - life); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
    }
    if (life < 1) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

/* ——— Copy email khi bấm Gmail ——— */
export function initEmailCopy() {
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[data-email]');
    if (!a) return;
    const ok = await copyText(a.dataset.email);
    if (ok) toast('Đã copy email ✓');
  });
}

export function initHero(cfg) {
  buildConstellation($('#constellation'));
  initZodiac();
  initCountdown(cfg.profile);
  const clock = $('#local-time');
  const format = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = format.format(now);
  }
  updateClock();
  setInterval(updateClock, 60000);
}
