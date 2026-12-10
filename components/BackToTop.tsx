'use client';

import { ArrowUp } from '@/components/DsIcons';

/** Scrolls the window to the top; smooth unless the user prefers reduced motion. */
export default function BackToTop() {
  return (
    <button
      type="button"
      className="ds-footer__totop"
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }}
    >
      Back to top <ArrowUp />
    </button>
  );
}
