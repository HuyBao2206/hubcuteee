import { env } from './utils.js';

// Mỗi hộp thoại tự khóa cuộn và hoàn trả focus khi đóng.
export const scroll = {
  scrollTo(target) {
    const behavior = env.reducedMotion ? 'instant' : 'smooth';
    if (target === 0) window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
  },
};
