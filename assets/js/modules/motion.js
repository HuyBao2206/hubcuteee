import { $$, env } from './utils.js';

// Mỗi hộp thoại tự khóa cuộn và hoàn trả focus khi đóng.
export const scroll = {
  scrollTo(target) {
    const behavior = env.reducedMotion ? 'instant' : 'smooth';
    if (target === 0) window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
  },
};

export function initScrollMotion() {
  if (env.reducedMotion || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.animate([
        { opacity: 0.55, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 460, easing: 'cubic-bezier(.2,.75,.25,1)' });
    }
  });
  $$('.section-head').forEach(el => observer.observe(el));
}
