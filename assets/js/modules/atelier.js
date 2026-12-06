/* Atelier — vũ đạo chuyển động, ánh sáng và vi tương tác.
 * Mọi hiệu ứng chỉ ghi transform/translate/opacity, gom vào rAF, tự dừng khi không cần.
 * Tôn trọng prefers-reduced-motion: khi bật, trang hiện đầy đủ và tĩnh. */
import { $, $$, env, clamp, onVisible } from './utils.js';

const html = document.documentElement;
const canMove = () => html.classList.contains('motion') && !env.reducedMotion;
const scrollTimeline = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: scroll()');

/* ——— Tách chữ thành từng từ (giữ nguyên thẻ <em>, chữ vẫn là văn bản thật) ——— */
export function splitWords(el) {
  if (!el || el.classList.contains('is-split')) return;
  let wi = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const inner = document.createElement('span');
          inner.className = 'w__i';
          inner.textContent = part;
          inner.style.setProperty('--wi', wi++);
          const outer = document.createElement('span');
          outer.className = 'w';
          outer.append(inner);
          frag.append(outer);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === Node.ELEMENT_NODE) walk(n);
    });
  };
  walk(el);
  el.classList.add('is-split');
}

/* ——— Hé lộ theo cuộn ——— */
function initReveal() {
  const io = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    batch.forEach((el, k) => {
      io.unobserve(el);
      const fixed = el.dataset.delay;
      const d = fixed != null ? Number(fixed) : k * 110;
      el.style.setProperty('--d', `${d}ms`);
      el.classList.add('is-in');
      // trả lại độ trễ 0 cho các tương tác hover sau khi đã hiện xong
      setTimeout(() => el.style.removeProperty('--d'), d + 1700);
    });
  }, { rootMargin: '0px 0px -9% 0px', threshold: 0.1 });

  const mark = (el, kind = '', delay) => {
    if (!el || el.hasAttribute('data-reveal')) return;
    el.setAttribute('data-reveal', kind);
    if (delay != null) el.dataset.delay = delay;
    io.observe(el);
  };

  $$('main .section-head').forEach((head) => {
    const parts = $$('.eyebrow, .section-title, .lead, .gallery__signature, .tot__sub, .oracle__sub, .library__stats, .gallery__controls', head);
    parts.forEach((el, i) => {
      if (el.classList.contains('section-title')) { splitWords(el); mark(el, 'title', i * 120); }
      else mark(el, '', i * 120);
    });
  });
  $$('#gallery-grid .bento__item').forEach((el) => mark(el, 'frame'));
  ['#fav-tabs', '#fav-panels', '#tot-game', '#oracle', '.oracle__disclaimer', '#library', '#gb-form', '.gb-board', '.marquee', '.footer__inner']
    .forEach((sel) => mark($(sel), '', sel === '#fav-panels' || sel === '.gb-board' ? 160 : 0));

  // Đường chân trời giữa các chương tự kéo dài khi tới gần
  const lineIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-lined');
    lineIO.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('main > .section:not(.hero)').forEach((s) => { s.setAttribute('data-reveal-line', ''); lineIO.observe(s); });
}

/* ——— Header: trong suốt trên hero, kính mờ khi cuộn, ẩn khi cuộn xuống ——— */
function initHeader() {
  const header = $('#site-header');
  const menuBtn = $('#menu-btn');
  if (!header) return;
  let lastY = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const dy = y - lastY;
    if (Math.abs(dy) < 6) return;
    const menuOpen = menuBtn?.getAttribute('aria-expanded') === 'true';
    const hide = dy > 0 && y > innerHeight * 0.75 && !menuOpen && !header.contains(document.activeElement) && !html.classList.contains('is-modal');
    header.classList.toggle('is-hidden', hide);
    lastY = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();
}

/* Nền chuyển động xuyên các chương; dải sáng trên tranh chỉ chạy trong khung nhìn. */
function initSkyMotion() {
  const hero = $('.hero');
  if (!hero) return;
  const { hardwareConcurrency: cores, deviceMemory: memory, connection } = navigator;
  const limited = (cores > 0 && cores <= 2) || (memory > 0 && memory <= 2);
  const sync = () => {
    if (document.hidden || limited || connection?.saveData) delete html.dataset.skyMotion;
    else html.dataset.skyMotion = env.lowPower ? 'gentle' : 'full';
  };
  sync();
  onVisible(hero, (visible) => hero.classList.toggle('has-drift', visible), { rootMargin: '0px' });
  connection?.addEventListener?.('change', sync);
  document.addEventListener('visibilitychange', sync);
}

/* ——— Parallax hero dự phòng cho trình duyệt chưa có scroll-timeline (chỉ desktop) ——— */
function initHeroParallaxFallback() {
  if (scrollTimeline || !env.finePointer || !canMove()) return;
  const hero = $('.hero');
  const art = $('.hero__art');
  const inner = $('.hero__inner');
  if (!hero || !art) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const h = hero.offsetHeight || innerHeight;
    const y = Math.min(scrollY, h);
    art.style.translate = `0 ${(y * 0.3).toFixed(1)}px`;
    if (matchMedia('(min-width: 900px)').matches) {
      inner.style.translate = `0 ${(-y * 0.14).toFixed(1)}px`;
      inner.style.opacity = String(clamp(1 - y / (h * 0.85), 0.1, 1).toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!ticking && scrollY < innerHeight * 1.3) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
}

/* ——— Đèn lồng theo con trỏ (desktop) ——— */
function initLantern() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = document.createElement('div');
  el.className = 'lantern';
  el.setAttribute('aria-hidden', 'true');
  document.body.prepend(el);
  let tx = innerWidth * 0.5, ty = innerHeight * 0.4, x = tx, y = ty, raf = 0;
  const loop = () => {
    x += (tx - x) * 0.1; y += (ty - y) * 0.1;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduce.matches) return;
    tx = e.clientX; ty = e.clientY;
    el.classList.add('is-on');
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  const rest = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    el.classList.remove('is-on');
  };
  document.documentElement.addEventListener('mouseleave', rest);
  reduce.addEventListener('change', rest);
}

/* ——— Nút từ tính: nghiêng nhẹ về phía con trỏ ——— */
function initMagnetic() {
  if (!env.finePointer || !canMove()) return;
  const SEL = '[data-magnetic], .explore, .header-contact, .btn--gold, .btn--ghost, .gallery__controls button, .lib__chip, .footer .socials a';
  let cur = null, rect = null;
  const release = (el) => { if (el) el.style.translate = ''; };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest?.(SEL);
    if (el !== cur) { release(cur); cur = el; rect = el ? el.getBoundingClientRect() : null; }
    if (!el || !rect || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    const k = rect.width < 70 ? 0.32 : 0.2;
    const dx = clamp((e.clientX - (rect.left + rect.width / 2)) * k, -12, 12);
    const dy = clamp((e.clientY - (rect.top + rect.height / 2)) * k, -8, 8);
    el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
  }, { passive: true });
  addEventListener('scroll', () => { if (cur) { release(cur); cur = null; } }, { passive: true });
}

/* ——— Dải phim: kéo bằng chuột + thanh tiến độ ——— */
function initFilmStrip() {
  const grid = $('#gallery-grid');
  if (!grid) return;
  const rail = document.createElement('div');
  rail.className = 'gallery__rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.append(document.createElement('span'));
  grid.after(rail);
  const bar = rail.firstChild;
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = grid.scrollWidth - grid.clientWidth;
    rail.hidden = max < 2;
    const f = grid.clientWidth / Math.max(1, grid.scrollWidth);
    const p = max > 0 ? grid.scrollLeft / max : 0;
    bar.style.setProperty('--f', `${(f * 100).toFixed(2)}%`);
    bar.style.setProperty('--x', `${(p * (1 / f - 1) * 100).toFixed(2)}%`);
  };
  grid.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  new ResizeObserver(update).observe(grid);
  update();

  if (!env.finePointer) return;
  let down = false, sx = 0, sl = 0, moved = 0;
  grid.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; sx = e.clientX; sl = grid.scrollLeft; moved = 0;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { grid.classList.add('is-dragging'); grid.scrollLeft = sl - dx; }
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (!grid.classList.contains('is-dragging')) return;
    const left = grid.scrollLeft;
    grid.classList.remove('is-dragging');
    // khôi phục snap mượt từ vị trí đang đứng
    grid.scrollLeft = left;
  });
  grid.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
}

/* ——— Chữ chạy cuối trang: tăng tốc & đổi chiều theo nhịp cuộn ——— */
function initMarquee() {
  const marquee = $('.marquee');
  const track = $('.marquee__track');
  const anim = track?.getAnimations?.()[0];
  if (!marquee || !anim || !canMove()) return;
  let lastY = scrollY, v = 0, dir = 1, raf = 0, visible = false;
  const tick = () => {
    const y = scrollY;
    const d = y - lastY;
    lastY = y;
    if (Math.abs(d) > 0.5) dir = d > 0 ? 1 : -1;
    v += (Math.abs(d) - v) * 0.08;
    anim.playbackRate = dir * (1 + Math.min(v * 0.22, 5));
    marquee.style.transform = `skewX(${clamp(-d * 0.18, -7, 7).toFixed(2)}deg)`;
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  onVisible(marquee, (vis) => { visible = vis; lastY = scrollY; if (vis && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: '0px' });
}

export function initAtelier() {
  // Tên ở hero luôn được tách chữ để màn mở đầu dựng từng từ
  splitWords($('#hero-name'));
  initHeader();
  initFilmStrip();
  initSkyMotion();
  if (!canMove()) return;
  initReveal();
  initHeroParallaxFallback();
  if (env.finePointer && !env.lowPower) {
    initLantern();
  }
  initMagnetic();
  initMarquee();
}
