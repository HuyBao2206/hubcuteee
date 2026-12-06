/* Bầu trời sống — trang đổi theo giờ, thứ, mùa và ngày lễ của chính người xem.
 *  Giờ:   sáng 05–08:59 · ngày 09–16:59 · hoàng hôn 17–18:59 · tối 19–23:59 · cú đêm 00–04:59
 *  Thứ:   badge trạng thái Thứ Hai / Thứ Sáu · cuối tuần hạt bay bồng bềnh hơn
 *  Mùa:   Tết (1–2) đào mai · Hè (5–7) bong bóng & nắng dưới nước · Thu (8–9) lá vàng · Đông (12) tuyết
 *  Lễ:    14/02 tim pixel · Trung Thu trăng rằm & đèn ông sao · 31/10 sương mù & dơi
 *         · tháng 12 mũ Noel trên ảnh đại diện · Giao thừa & mùng 1 pháo hoa 5 giây đầu
 *  Xem trước: thêm ?time=21:30&date=2026-12-31 vào cuối link. */
import { $, h, svg, env } from './utils.js';
import { createSky, fireworks } from './sky-fx.js';

const html = document.documentElement;
const pad = (n) => String(n).padStart(2, '0');
const canMove = () => html.classList.contains('motion') && !env.reducedMotion;

// Mùng 1 Tết Nguyên Đán và Rằm tháng Tám (Trung Thu) theo dương lịch
const TET = { 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08' };
const MID_AUTUMN = { 2025: '10-06', 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19', 2033: '09-08', 2034: '09-27', 2035: '09-16' };
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/* ——— Đồng hồ (có thể giả lập bằng ?time= & ?date=) ——— */
function makeClock() {
  const q = new URLSearchParams(location.search);
  const target = new Date();
  let fixed = false;
  const d = (q.get('date') || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (d) { target.setFullYear(+d[1], +d[2] - 1, +d[3]); fixed = true; }
  const t = (q.get('time') || '').match(/^(\d{1,2})(?::?(\d{2}))?$/);
  if (t) { target.setHours(+t[1] % 24, +(t[2] || 0), 0, 0); fixed = true; }
  const offset = fixed ? target.getTime() - Date.now() : 0;
  return () => new Date(Date.now() + offset);
}

export function readMoment(d) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), hr = d.getHours(), wd = d.getDay();
  const phase = hr < 5 ? 'night' : hr < 9 ? 'morning' : hr < 17 ? 'day' : hr < 19 ? 'dusk' : 'evening';
  const season = m <= 2 ? 'tet' : m >= 5 && m <= 7 ? 'summer' : m === 8 || m === 9 ? 'autumn' : m === 12 ? 'winter' : 'none';
  const md = `${pad(m)}-${pad(day)}`;
  const today = new Date(y, m - 1, day);
  const diff = (mmdd) => { const [a, b] = mmdd.split('-').map(Number); return Math.round((today - new Date(y, a - 1, b)) / 864e5); };
  const tet = TET[y] ? diff(TET[y]) : null;
  const moon = diff(MID_AUTUMN[y] || '09-15');
  const occ = new Set();
  if (md === '02-14') occ.add('valentine');
  if (md === '10-31') occ.add('halloween');
  if (m === 12) occ.add('xmas');
  if (moon >= -5 && moon <= 3) occ.add('mid-autumn');
  if ((md === '12-31' && hr >= 18) || md === '01-01' || (tet === -1 && hr >= 18) || tet === 0) occ.add('fireworks');
  return {
    d, hr, min: d.getMinutes(), wd, phase, season, occ,
    weekend: wd === 0 || wd === 6,
    theme: phase === 'morning' || phase === 'day' ? 'light' : 'dark',
  };
}

/* ——— Biểu tượng ——— */
const GLYPH = {
  morning: '<svg viewBox="0 0 24 24"><path d="M6.6 16.5a5.4 5.4 0 0 1 10.8 0"/><path d="M3 16.5h18M7 19.5h10"/><g class="rays"><path d="M12 5.2v2.3M5.6 8.4l1.6 1.6M18.4 8.4l-1.6 1.6M2.8 13.2h2.1M19.1 13.2h2.1"/></g></svg>',
  day: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><g class="rays"><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6"/></g></svg>',
  dusk: '<svg viewBox="0 0 24 24"><path d="M6.4 14.6a5.6 5.6 0 0 1 11.2 0"/><path d="M2.8 14.6h18.4M5.8 17.6h12.4M8.8 20.6h6.4"/><path class="rays" d="M12 4.4v2M5.4 7.6 6.8 9M18.6 7.6 17.2 9"/></svg>',
  evening: '<svg viewBox="0 0 24 24"><path d="M19.4 14.6A7.9 7.9 0 1 1 9.4 4.6a6.3 6.3 0 0 0 10 10Z"/><path class="rays" d="M17.4 3.2v3.2M15.8 4.8H19M20.6 8.6v1.8M19.7 9.5h1.8"/></svg>',
  night: '<svg viewBox="0 0 24 24"><path d="M6.2 7.6 4.8 4.4l3.4 1.5C9.3 5.3 10.6 5 12 5s2.7.3 3.8.9l3.4-1.5-1.4 3.2c.8 1 1.2 2.3 1.2 3.7v3.2a7 7 0 0 1-14 0v-3.2c0-1.4.4-2.7 1.2-3.7Z"/><g class="eyes"><circle cx="9.3" cy="11.2" r="2.1"/><circle cx="14.7" cy="11.2" r="2.1"/><circle class="pupil" cx="9.3" cy="11.2" r=".75"/><circle class="pupil" cx="14.7" cy="11.2" r=".75"/></g><path d="M11.2 14.1 12 15.3l.8-1.2"/></svg>',
};
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const HAT = `<svg class="santa-hat" viewBox="0 0 72 60" aria-hidden="true">
  <defs>
    <linearGradient id="hub-hat-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef4c62"/><stop offset=".55" stop-color="#c0233c"/><stop offset="1" stop-color="#7d1024"/></linearGradient>
    <radialGradient id="hub-hat-f" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f3ece1"/><stop offset="1" stop-color="#d9cebd"/></radialGradient>
  </defs>
  <path d="M10 44C12 30 19 15 34 9.5c9-3.3 17.5-.8 22.5 6 3.2 4.4 4.3 10 4 15.5-2.8-4.6-7.2-7-11.2-6.4 2.8 6.3 4 13 4.2 19.4Z" fill="url(#hub-hat-r)"/>
  <path d="M34 9.5c9-3.3 17.5-.8 22.5 6-6-3.8-13.8-4.4-20.6-1.5Z" fill="#fff" opacity=".18"/>
  <rect x="5" y="40" width="54" height="13" rx="6.5" fill="url(#hub-hat-f)"/>
  <circle cx="61" cy="33" r="7" fill="url(#hub-hat-f)"/>
</svg>`;
const LANTERN = `<svg viewBox="0 0 60 92" aria-hidden="true">
  <defs><radialGradient id="hub-lt" cx=".5" cy=".48" r=".6"><stop offset="0" stop-color="#fff2b8"/><stop offset=".35" stop-color="#ffb347"/><stop offset=".8" stop-color="#e0452b"/><stop offset="1" stop-color="#a3201b"/></radialGradient></defs>
  <path d="M30 0v26" stroke="currentColor" stroke-width="1" opacity=".55"/>
  <path d="M30 24l6.2 12.6 13.9 2-10 9.8 2.4 13.8L30 55.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2Z" fill="url(#hub-lt)" stroke="#ffd98a" stroke-width=".8" stroke-linejoin="round"/>
  <path d="M30 24v31.7M10 38.6l20 6.3 20-6.3M17.5 62.2 30 44.9l12.5 17.3" stroke="#ffe3a3" stroke-width=".6" opacity=".55" fill="none"/>
  <path d="M30 62v10" stroke="#ffcf70" stroke-width="1.2"/><path d="M27 72h6l-1.2 14h-3.6Z" fill="#e0452b"/><path d="M28.2 86v6M30 86v6M31.8 86v6" stroke="#ffb347" stroke-width=".7"/>
</svg>`;

/* ——— Lời chào: mặt đồng hồ bầu trời + tấm thiệp gõ chữ ——— */
function buildGreeter() {
  const ring = svg(`<svg class="sky-dial__ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="t" cx="26" cy="26" r="24"/><circle class="a" cx="26" cy="26" r="24" pathLength="1"/><circle class="s" cx="26" cy="2" r="2.2"/></svg>`);
  const glyph = h('span', { class: 'sky-dial__glyph', 'aria-hidden': 'true' });
  const dial = h('button', { class: 'sky-dial', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'sky-card', 'aria-label': 'Lời chào theo thời gian' }, ring, glyph);
  const meta = h('p', { class: 'sky-card__meta' });
  const typed = h('span', { class: 'sky-card__typed', 'aria-hidden': 'true' });
  const sr = h('span', { class: 'sr-only' });
  const msg = h('p', { class: 'sky-card__msg' }, typed, sr);
  const go = h('a', { class: 'sky-card__go', href: '#tin-hieu', hidden: true });
  go.append(svg(ARROW));
  const pips = h('div', { class: 'sky-card__pips', 'aria-hidden': 'true' });
  const card = h('div', { class: 'sky-card', id: 'sky-card', role: 'group', 'aria-label': 'Lời chào' }, meta, msg, go, pips);
  const root = h('aside', { class: 'sky-note', 'aria-label': 'Lời chào' }, dial, card);
  document.body.append(root);

  const oracleTitle = $('#oracle-title')?.textContent?.trim();
  if (oracleTitle) go.setAttribute('aria-label', `Đến mục ${oracleTitle}`);

  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
  const graphemes = (s) => (seg ? [...seg.segment(s)].map((x) => x.segment) : Array.from(s));

  let list = [], idx = 0, timers = [], open = false, hold = false, auto = false;
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const setMeta = (mo) => {
    meta.replaceChildren(h('span', { text: WEEKDAYS[mo.wd] }), h('i', { 'aria-hidden': 'true' }), h('time', { text: `${pad(mo.hr)}:${pad(mo.min)}` }));
  };
  const type = (text, done) => {
    const parts = graphemes(text);
    sr.textContent = text;
    typed.textContent = '';
    card.classList.add('is-typing');
    if (!canMove()) { typed.textContent = text; card.classList.remove('is-typing'); done(); return; }
    let i = 0;
    const step = () => {
      typed.textContent += parts[i++];
      if (i < parts.length) later(step, /[,.!?]/.test(parts[i - 1]) ? 150 : 26 + Math.random() * 22);
      else { card.classList.remove('is-typing'); done(); }
    };
    later(step, 260);
  };
  const show = (i) => {
    idx = i;
    const item = list[i];
    pips.replaceChildren(...(list.length > 1 ? list.map((_, k) => h('i', { class: k === i ? 'is-on' : '' })) : []));
    go.hidden = !item.go;
    card.classList.remove('is-swap');
    void card.offsetWidth;
    card.classList.add('is-swap');
    type(item.text, () => {
      if (hold) return;
      if (i < list.length - 1) later(() => show(i + 1), 3600);
      else if (auto) later(() => setOpen(false), 6500);
    });
  };
  function setOpen(v, isAuto = false) {
    open = v; auto = isAuto;
    clear();
    root.classList.toggle('is-open', v);
    dial.setAttribute('aria-expanded', String(v));
    card.toggleAttribute('inert', !v);
    if (v && list.length) show(0);
  }
  card.toggleAttribute('inert', true);
  dial.addEventListener('click', () => setOpen(!open));
  go.addEventListener('click', () => setOpen(false));
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { setOpen(false); dial.focus(); } });
  // di chuột / focus vào thiệp → giữ nguyên, không tự đóng
  const pause = () => { hold = true; clear(); card.classList.remove('is-typing'); typed.textContent = list[idx]?.text || ''; };
  const resume = () => { if (!open) return; hold = false; clear(); if (idx < list.length - 1) later(() => show(idx + 1), 2400); else later(() => setOpen(false), 4500); };
  // thiệp tự mở sẽ lịch sự thu lại khi khách bắt đầu cuộn khám phá
  addEventListener('scroll', () => { if (open && auto && !hold && scrollY > innerHeight * 0.9) setOpen(false); }, { passive: true });
  card.addEventListener('pointerenter', pause);
  card.addEventListener('pointerleave', resume);
  card.addEventListener('focusin', pause);
  card.addEventListener('focusout', (e) => { if (!card.contains(e.relatedTarget)) resume(); });

  // Ở đầu trang, mặt đồng hồ "đậu" lên trên dải chân hero (mạng xã hội · giờ VN) thay vì đè lên nó
  const foot = $('.hero__foot');
  if (foot) {
    let ticking = false;
    const lift = () => {
      ticking = false;
      const r = foot.getBoundingClientRect(), vh = innerHeight, bottom = parseFloat(getComputedStyle(root).bottom) || 16;
      const zoneTop = vh - bottom - dial.offsetHeight;
      const v = r.top < vh && r.bottom > zoneTop ? Math.max(0, Math.min(r.height + 14, vh - bottom - r.top + 14)) : 0;
      root.style.setProperty('--lift', `${v.toFixed(0)}px`);
    };
    const req = () => { if (!ticking && scrollY < innerHeight * 1.5) { ticking = true; requestAnimationFrame(lift); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req, { passive: true });
    requestAnimationFrame(lift);
  }

  return {
    update(mo, items) {
      list = items;
      root.dataset.phase = mo.phase;
      glyph.replaceChildren(svg(GLYPH[mo.phase]));
      setMeta(mo);
      // vòng cung = phần đã trôi qua của ngày; ngôi sao nhỏ là "mặt trời" đang ở đâu
      const f = (mo.hr * 60 + mo.min) / 1440;
      ring.querySelector('.a').style.strokeDashoffset = String(1 - f);
      const a = f * Math.PI * 2 - Math.PI / 2;
      const s = ring.querySelector('.s');
      s.setAttribute('cx', (26 + Math.cos(a) * 24).toFixed(2));
      s.setAttribute('cy', (26 + Math.sin(a) * 24).toFixed(2));
    },
    open: () => setOpen(true, true),
  };
}

/* ——— Badge trạng thái đầu/cuối tuần ——— */
function renderStatus(mo, cfg) {
  const text = mo.wd === 1 ? cfg.status?.monday : mo.wd === 5 ? cfg.status?.friday : '';
  let el = $('.hero__status');
  if (!text) { el?.remove(); return; }
  if (!el) {
    el = h('p', { class: 'hero__status' }, h('span', { class: 'hero__status-dot', 'aria-hidden': 'true' }), h('span', { class: 'hero__status-text' }));
    $('#hero-countdown')?.after(el);
  }
  el.dataset.day = mo.wd === 1 ? 'monday' : 'friday';
  el.lastChild.textContent = text;
}

/* ——— Mũ Noel trên góc ảnh đại diện (tháng 12) ——— */
function renderHat(on) {
  const av = $('#hero-avatar');
  if (!av) return;
  let wrap = av.parentElement?.classList.contains('avatar-wrap') ? av.parentElement : null;
  if (!on) { wrap?.querySelector('.santa-hat')?.remove(); return; }
  if (!wrap) { wrap = h('span', { class: 'avatar-wrap' }); av.before(wrap); wrap.append(av); }
  if (!wrap.querySelector('.santa-hat')) wrap.append(svg(HAT));
}

/* ——— Trăng rằm + đèn ông sao (Trung Thu) ——— */
function renderMoon(on) {
  let el = $('.moon-fest');
  if (!on) { el?.remove(); return; }
  if (el) return;
  el = h('div', { class: 'moon-fest', 'aria-hidden': 'true' },
    h('span', { class: 'moon-fest__halo' }), h('span', { class: 'moon-fest__moon' }), h('span', { class: 'moon-fest__lantern' }));
  el.lastChild.append(svg(LANTERN));
  ($('.hero') || document.body).append(el);
}

/* ——— Sương mù Halloween · nắng xuyên mặt nước mùa hè (lớp CSS) ——— */
function renderLayer(cls, on, n = 3) {
  let el = $(`.${cls}`);
  if (!on) { el?.remove(); return; }
  if (!el) { el = h('div', { class: cls, 'aria-hidden': 'true' }, ...Array.from({ length: n }, () => h('i'))); document.body.prepend(el); }
}

/* ——— Chọn hệ hạt cho khoảnh khắc ——— */
function particles(mo) {
  const list = [];
  const calm = mo.theme === 'light'; // ban ngày: tinh gọn, không xao nhãng
  if (mo.season === 'winter') list.push('snow');
  if (mo.season === 'tet') list.push('petals');
  if (mo.season === 'autumn') list.push('leaves');
  if (mo.season === 'summer') list.push('bubbles');
  if (mo.phase === 'dusk') list.push('motes');
  if (mo.phase === 'evening') { if (mo.season !== 'winter') list.push('fireflies'); list.push('sparkles'); }
  if (mo.phase === 'night') list.push('shooting', 'sparkles');
  if (mo.occ.has('halloween')) list.push('bats');
  if (mo.occ.has('valentine')) list.push('hearts');
  return { list, light: mo.theme === 'light', float: mo.weekend ? 1.6 : 1, density: calm ? 0.45 : 1 };
}

function greetings(mo, cfg) {
  const out = [];
  if (mo.season === 'tet' && cfg.newYear) out.push({ text: cfg.newYear, go: true });
  const g = cfg.greetings?.[mo.phase];
  if (g) out.push({ text: g, go: mo.phase === 'evening' });
  if (mo.weekend && cfg.weekend) out.push({ text: cfg.weekend });
  return out;
}

export function initAmbience(config) {
  const cfg = config.ambience || {};
  const now = makeClock();
  const greeter = buildGreeter();
  const sky = canMove() ? createSky() : null;
  const updateSky = (mo) => sky?.set(canMove() ? particles(mo) : {});
  if (sky) {
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => updateSky(readMoment(now())));
  }
  let key = '';

  const metaTheme = $('meta[name="theme-color"]');
  const metaScheme = $('meta[name="color-scheme"]');

  const apply = (mo) => {
    html.dataset.phase = mo.phase;
    html.dataset.theme = mo.theme;
    html.dataset.season = mo.season;
    html.dataset.occasion = [...mo.occ].join(' ');
    html.toggleAttribute('data-weekend', mo.weekend);
    metaTheme?.setAttribute('content', getComputedStyle(html).getPropertyValue('--page').trim());
    metaScheme?.setAttribute('content', mo.theme);
    renderStatus(mo, cfg);
    renderHat(mo.occ.has('xmas'));
    renderMoon(mo.occ.has('mid-autumn'));
    renderLayer('fx-fog', mo.occ.has('halloween'));
    renderLayer('fx-rays', mo.season === 'summer' && mo.theme === 'dark', 5);
    updateSky(mo);
  };

  const tick = (first = false) => {
    const mo = readMoment(now());
    greeter.update(mo, greetings(mo, cfg));
    const k = [mo.phase, mo.season, [...mo.occ].join(), mo.weekend, mo.wd].join('|');
    if (k === key) return;
    const changed = !!key;
    key = k;
    // đổi khoảnh khắc khi đang xem → chuyển cảnh mềm bằng View Transitions
    if (changed && document.startViewTransition && canMove()) document.startViewTransition(() => apply(mo));
    else apply(mo);
    if (first && mo.occ.has('fireworks') && canMove()) setTimeout(() => fireworks({ duration: 5000, light: mo.theme === 'light' }), 350);
  };
  tick(true);
  // canh đúng đầu phút để đồng hồ & giai đoạn đổi chính xác
  setTimeout(() => { tick(); setInterval(tick, 60000); }, (60 - new Date().getSeconds()) * 1000 + 50);
  setTimeout(() => greeter.open(), canMove() ? 2700 : 600);
  initHeaderTone();
}

/* ——— Header đổi mực theo nền bên dưới (trang giấy sáng / dải đêm) ——— */
function initHeaderTone() {
  const header = $('#site-header');
  const menuBtn = $('#menu-btn');
  if (!header) return;
  const DARK = '.hero, .oracle-sec, .library-sec';
  let bands = [], ticking = false;
  const measure = () => {
    bands = [...document.querySelectorAll('main > section, footer')].map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY, dark: el.matches(DARK) };
    });
  };
  const update = () => {
    ticking = false;
    if (html.dataset.theme !== 'light') { header.classList.remove('is-on-light'); return; }
    const y = scrollY + header.offsetHeight * 0.5;
    const band = bands.find((b) => y >= b.top && y < b.bottom);
    // menu di động mở (nền đêm phủ kín) → header luôn dùng mực sáng
    const menuOpen = menuBtn?.getAttribute('aria-expanded') === 'true';
    header.classList.toggle('is-on-light', !menuOpen && !!band && !band.dark);
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  measure();
  update();
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { measure(); req(); }, { passive: true });
  new ResizeObserver(() => { measure(); req(); }).observe(document.body);
  new MutationObserver(req).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  if (menuBtn) new MutationObserver(req).observe(menuBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
}
