/* Điểm khởi động — ghép các module lại với nhau */
import { CONFIG } from './config.js';
import { $, hydrateMedia } from './modules/utils.js';
import { renderAll } from './modules/render.js';
import { initHero, initEmailCopy } from './modules/hero.js';
import { scroll } from './modules/motion.js';
import { initNav } from './modules/nav.js';
import { initGallery } from './modules/gallery.js';
import { initFavorites } from './modules/favorites.js';
import { initThisOrThat } from './modules/this-or-that.js';
import { initOracle } from './modules/oracle.js';
import { initLibrary } from './modules/library.js';
import { initGuestbook } from './modules/guestbook.js';
import { createPlayer } from './modules/music-player.js';
import { initTilt } from './modules/fx.js';
import { initAtelier } from './modules/atelier.js';
import { initAmbience } from './modules/ambience.js';

/* Mỗi module chạy độc lập: một lỗi không làm hỏng phần còn lại */
const safe = (name, fn) => { try { return fn(); } catch (err) { console.warn(`[HUB] ${name} lỗi:`, err); return undefined; } };

safe('render', () => renderAll(CONFIG));
safe('hero', () => initHero(CONFIG));
safe('email', () => initEmailCopy());
safe('favorites', () => initFavorites(CONFIG));
safe('this-or-that', () => initThisOrThat(CONFIG));
safe('oracle', () => initOracle(CONFIG));
safe('nav', () => initNav(scroll));
safe('gallery', () => initGallery(CONFIG.gallery));
safe('library', () => initLibrary(CONFIG));
safe('guestbook', () => initGuestbook(CONFIG));
safe('player', () => createPlayer(CONFIG));
safe('fx', initTilt);
safe('media', () => hydrateMedia());

safe('atelier', initAtelier);
safe('ambience', () => initAmbience(CONFIG));
