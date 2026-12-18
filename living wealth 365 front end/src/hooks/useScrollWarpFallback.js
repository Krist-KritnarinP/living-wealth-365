import { useEffect } from 'react';

const FALLBACK_SELECTOR =
  '.home-scroll-stage, .public-warp-flow > div > :is(section, article):not(:first-child):not(.no-scroll-warp)';

/**
 * Progressive IntersectionObserver fallback for older browsers that do not
 * support native CSS Scroll-Driven Animations (`animation-timeline: view()`).
 * No-ops completely in modern Chrome/Edge/Safari/Firefox and under reduced motion.
 */
export function useScrollWarpFallback(pathname, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const supportsNative =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    if (supportsNative) return undefined;

    const nodes = Array.from(document.querySelectorAll(FALLBACK_SELECTOR)).filter(
      (el) => !el.querySelector('[class*="sticky"], .modal-open, [role="dialog"]')
    );
    if (nodes.length === 0) return undefined;

    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.setAttribute(
        'data-scroll-fallback',
        rect.top < window.innerHeight * 0.85 ? 'visible' : 'pending'
      );
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.setAttribute(
            'data-scroll-fallback',
            entry.isIntersecting ? 'visible' : 'pending'
          );
        }
      },
      { threshold: 0.12 }
    );

    nodes.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      nodes.forEach((el) => el.removeAttribute('data-scroll-fallback'));
    };
  }, [pathname, enabled]);
}
