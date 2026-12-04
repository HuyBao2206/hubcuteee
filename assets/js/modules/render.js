/* Dựng toàn bộ nội dung từ CONFIG vào khung HTML */
import { $, h, svg, nfc, hues, mediaWithFallback, loadImage } from './utils.js';
import { ICONS } from './icons.js';

const CJK_RE = /[぀-ヿ㐀-鿿가-힯]/;
const hasCJK = (s) => CJK_RE.test(s || '');

export function formatBirthday(iso) {
  const [y, m, d] = String(iso).split('-');
  return `${d}.${m}.${y}`;
}

/* ———————————————————— Socials ———————————————————— */
export function socialLinks(socials, { small = false } = {}) {
  return socials.map((s) => {
    const icon = svg(ICONS[s.id] || ICONS.external);
    let a;
    if (s.email) {
      a = h('a', { href: `mailto:${s.email}`, 'data-tip': s.label, 'aria-label': `${s.label}: ${s.email} (tự copy địa chỉ)`, 'data-email': s.email, 'data-magnetic': small ? null : '' }, icon);
    } else {
      a = h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', 'data-tip': s.label, 'aria-label': `${s.label} (mở tab mới)`, 'data-magnetic': small ? null : '' }, icon);
    }
    return h('li', {}, a);
  });
}

/* ———————————————————— Hero ———————————————————— */
function renderHero(cfg) {
  const p = cfg.profile;
  const parts = nfc(p.name).trim().split(/\s+/);
  const lastName = parts.pop();
  $('#hero-name').replaceChildren(parts.length ? parts.join(' ') + ' ' : '', h('em', { text: lastName }));
  $('#hero-name').setAttribute('aria-label', nfc(p.name));

  const meta = $('#hero-meta');
  meta.replaceChildren(
    h('li', {},
      h('span', { class: 'zodiac', id: 'zodiac' },
        h('button', { class: 'zodiac__btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'zodiac-card' },
          h('span', { class: 'zodiac__glyph' }, svg(ICONS.cancer)), h('span', { class: 'sr-only', text: `${p.zodiac.symbol} ` }), p.zodiac.name),
        h('span', { class: 'zodiac__card', id: 'zodiac-card', role: 'tooltip' },
          svg('<svg class="zodiac__map" id="constellation" viewBox="60 0 280 300" aria-hidden="true"></svg>'),
          h('strong', { text: p.zodiac.name }),
          `Cung ${p.zodiac.element} · Chủ quản: ${p.zodiac.ruler}`))),
    h('li', {}, h('time', { datetime: p.birthday, text: formatBirthday(p.birthday) })),
    h('li', { text: p.job }),
  );

  const av = $('#hero-avatar');
  if (p.avatar) {
    loadImage(p.avatar).then((ok) => {
      if (!ok) return;
      const img = h('img', { alt: `Ảnh đại diện của ${p.name}`, width: 368, height: 368, decoding: 'async', src: p.avatar });
      img.addEventListener('load', () => { img.classList.add('is-loaded'); av.querySelector('.avatar__fallback')?.setAttribute('hidden', ''); }, { once: true });
      av.append(img);
    });
  }
  $('#hero-socials').replaceChildren(...socialLinks(cfg.socials));
}

/* ———————————————————— Quote ———————————————————— */
function renderQuote(cfg) {
  $('#quote-text').textContent = nfc(cfg.profile.quote);
}

/* ———————————————————— Gallery ———————————————————— */
function renderGallery(cfg) {
  const grid = $('#gallery-grid');
  const items = cfg.gallery || [];
  if (!items.length) {
    const labels = ['Bình minh', 'Phố cũ', 'Mặt nước', 'Những chuyến đi', 'Đêm trăng'];
    grid.replaceChildren(...labels.map((l) => {
      const ph = h('div', { class: 'bento__ph' }, svg(ICONS.image), h('span', { text: l }));
      for (const [k, v] of Object.entries(hues(l))) ph.style.setProperty(k, v);
      return h('figure', { class: 'bento__item is-empty', 'aria-hidden': 'true' }, ph);
    }));
    return;
  }
  grid.replaceChildren(...items.map((it, i) => {
    const img = h('img', { src: it.src, alt: it.alt || `Ảnh ${i + 1}`, loading: 'lazy', decoding: 'async', width: it.width || 1200, height: it.height || 1500 });
    const btn = h('button', { class: 'bento__btn', type: 'button', 'data-index': i, 'aria-label': `Xem ảnh lớn: ${it.alt || `ảnh ${i + 1}`}` },
      img, it.caption ? h('span', { class: 'bento__cap', text: it.caption }) : null);
    return h('figure', { class: 'bento__item', style: { aspectRatio: `${it.width || 3} / ${it.height || 4}` } }, btn);
  }));
}

/* ———————————————————— Favorites ———————————————————— */
const TABS = [
  { id: 'artists', label: 'Nghệ sĩ', per: 4 },
  { id: 'music', label: 'Âm nhạc', per: 3 },
  { id: 'movies', label: 'Phim', per: 4 },
  { id: 'languages', label: 'Ngôn ngữ', per: 3 },
];
const LANG_PATTERN = ['en', 'fr', 'zh', 'ko'];

function linkLabel(url) {
  if (/spotify\./i.test(url)) return 'Spotify';
  if (/youtu\.?be/i.test(url)) return 'YouTube';
  return 'Nghe';
}

function artistCard(a) {
  return h('article', { class: 'fcard fcard--artist', 'data-tilt': '5' },
    mediaWithFallback({ src: a.img, alt: `Chân dung ${a.name}`, name: a.name, className: 'fcard__media', width: 800, height: 1000 }),
    h('div', { class: 'fcard__body' },
      h('h4', { class: 'fcard__title', text: a.name }),
      h('p', { class: 'fcard__sub', text: a.sub })),
    h('span', { class: 'glare', 'aria-hidden': 'true' }));
}

function musicCard(m) {
  const card = h('article', { class: 'fcard fcard--music' });
  const { '--h1': h1 } = hues(m.title);
  const vinyl = h('div', { class: 'vinyl', 'aria-hidden': 'true' }, h('div', { class: 'vinyl__disc', style: { '--label': `hsl(${h1} 60% 62%)` } }));
  const sleeve = mediaWithFallback({ src: m.img, alt: `Ảnh bìa ${m.title}`, name: m.title, className: 'sleeve', width: 600, height: 600 });
  const toggle = h('button', { class: 'vinyl-toggle', type: 'button', 'aria-pressed': 'false', 'aria-label': `Xem đĩa than: ${m.title}` });
  toggle.addEventListener('click', () => {
    const open = card.classList.toggle('is-open');
    toggle.setAttribute('aria-pressed', String(open));
  });
  const body = h('div', { class: 'fcard__body' },
    h('div', {}, h('h4', { class: 'fcard__title', text: m.title }), h('p', { class: 'fcard__sub', text: m.artist })),
    m.link ? h('a', { class: 'fcard__link', href: m.link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Nghe ${m.title} trên ${linkLabel(m.link)} (mở tab mới)` },
      linkLabel(m.link), svg(ICONS.external)) : null);
  card.append(h('div', { class: 'vinyl-wrap' }, vinyl, sleeve), toggle, body);
  return card;
}

function movieCard(mv) {
  const cjk = hasCJK(mv.title);
  const showVi = mv.vi && nfc(mv.vi) !== nfc(mv.title);
  const tilt = h('div', { class: 'tilt', 'data-tilt': '' },
    h('span', { class: `fcard__badge${mv.type === 'Series' ? ' fcard__badge--series' : ''}`, text: mv.type }),
    mediaWithFallback({ src: mv.img, alt: `Poster ${showVi ? mv.vi : mv.title}`, name: mv.title, className: 'fcard__media', width: 800, height: 1200, cjk }),
    h('div', { class: 'fcard__body' },
      h('h4', { class: `fcard__title${cjk ? ' cjk' : ''}`, lang: cjk ? 'zh' : null, text: mv.title }),
      showVi ? h('p', { class: 'fcard__vi', text: mv.vi }) : null),
    h('span', { class: 'glare', 'aria-hidden': 'true' }));
  return h('article', { class: 'fcard fcard--movie' }, tilt);
}

function langCard(l, i) {
  const cjk = hasCJK(l.greeting);
  const lang = ['en', 'fr', 'zh', 'ko'][i] || null;
  return h('article', { class: 'fcard fcard--lang', 'data-pattern': LANG_PATTERN[i % 4] },
    h('p', { class: `lang__big${cjk ? ' cjk' : ''}`, lang, 'data-greeting': l.greeting },
      h('span', { class: 'lang__text', text: l.greeting }), h('span', { class: 'lang__caret', 'aria-hidden': 'true' })),
    h('div', {},
      l.romanization ? h('p', { class: 'lang__roman', text: l.romanization }) : null,
      h('p', { class: 'lang__name' }, h('span', { class: hasCJK(l.name) ? 'cjk' : '', lang, text: l.name }), h('span', { 'aria-hidden': 'true', text: `0${i + 1}` }))));
}

function carousel(id, items, render, per) {
  const slides = items.map((it, i) => h('div', { class: 'carousel__slide', role: 'group', 'aria-roledescription': 'thẻ', 'aria-label': `${i + 1} / ${items.length}` }, render(it, i)));
  const nav = (dir) => h('button', { class: `carousel__nav carousel__nav--${dir}`, type: 'button', 'aria-label': dir === 'prev' ? 'Thẻ trước' : 'Thẻ kế tiếp', 'data-magnetic': '' },
    svg(ICONS[dir]),
    dir === 'next' ? svg('<svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" pathLength="1"/></svg>') : null);
  return h('div', { class: `carousel carousel--${per}`, 'data-carousel': id },
    h('div', { class: 'carousel__viewport' },
      nav('prev'),
      h('div', { class: 'carousel__track', tabindex: '0', 'data-lenis-prevent-horizontal': '', 'aria-label': 'Dùng phím mũi tên trái/phải để chuyển thẻ' }, slides),
      nav('next')),
    h('div', { class: 'carousel__foot' },
      h('p', { class: 'carousel__count', 'aria-live': 'polite' }, h('b', { text: '01' }), ` / ${String(items.length).padStart(2, '0')}`),
      h('div', { class: 'carousel__progress', 'aria-hidden': 'true' }, h('span')),
      h('div', { class: 'carousel__dots' }, items.map((_, i) => h('button', { type: 'button', 'aria-label': `Tới thẻ ${i + 1}`, 'data-dot': i })))));
}

function renderFavorites(cfg) {
  const f = cfg.favorites;
  const renders = { artists: artistCard, music: musicCard, movies: movieCard, languages: langCard };
  const tabs = $('#fav-tabs');
  const panels = $('#fav-panels');
  TABS.forEach((t, i) => {
    tabs.append(h('button', { type: 'button', role: 'tab', id: `tab-${t.id}`, 'aria-controls': `panel-${t.id}`, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', text: t.label }));
    panels.append(h('div', { class: 'fav-panel', role: 'tabpanel', id: `panel-${t.id}`, 'aria-labelledby': `tab-${t.id}`, hidden: i !== 0, tabindex: '-1' },
      h('h3', { class: 'fav-panel__title', text: t.label }),
      carousel(t.id, f[t.id] || [], renders[t.id], t.per)));
  });
}

/* ———————————————————— Footer ———————————————————— */
function renderFooter(cfg) {
  $('#footer-socials').replaceChildren(...socialLinks(cfg.socials, { small: true }));
  $('#year').textContent = new Date().getFullYear();
  const pl = cfg.music?.playlist || [];
  const credit = $('#music-credit');
  if (!pl.length) { credit.hidden = true; return; }
  credit.replaceChildren('Nhạc nền: ', ...pl.flatMap((t, i) => [
    i ? ' · ' : '',
    `“${t.title}” — ${t.artist}`,
    t.source ? ' (' : '',
    t.source ? (t.sourceUrl ? h('a', { href: t.sourceUrl, target: '_blank', rel: 'noopener noreferrer', text: t.source }) : t.source) : '',
    t.source ? ')' : '',
  ]));
}

/* ———————————————————— SEO đồng bộ từ config ———————————————————— */
function syncMeta(cfg) {
  const url = cfg.site.url;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
  const ld = document.getElementById('ld-person');
  if (ld) {
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Person',
      name: cfg.profile.name, alternateName: cfg.profile.nickname, jobTitle: cfg.profile.job,
      birthDate: cfg.profile.birthday, url, image: new URL(cfg.profile.avatar, url).href,
      sameAs: cfg.socials.filter((s) => s.url).map((s) => s.url),
    });
  }
}

export function renderAll(cfg) {
  renderHero(cfg);
  renderQuote(cfg);
  renderGallery(cfg);
  renderFavorites(cfg);
  renderFooter(cfg);
  syncMeta(cfg);
}
