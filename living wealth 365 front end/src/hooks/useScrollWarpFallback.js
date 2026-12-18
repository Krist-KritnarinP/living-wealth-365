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

    const observed = new Set();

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

    const scanAndObserve = () => {
      const nodes = document.querySelectorAll(FALLBACK_SELECTOR);
      for (const el of nodes) {
        if (observed.has(el)) continue;
        if (el.querySelector('[class*="sticky"], .modal-open, [role="dialog"]')) continue;
        observed.add(el);
        const rect = el.getBoundingClientRect();
        el.setAttribute(
          'data-scroll-fallback',
          rect.top < window.innerHeight * 0.85 ? 'visible' : 'pending'
        );
        observer.observe(el);
      }
    };

    scanAndObserve();

    // Catch sections mounted asynchronously after React.lazy() / Suspense resolves
    const mainEl = document.querySelector('main.public-warp-flow');
    const mutationObserver = mainEl ? new MutationObserver(scanAndObserve) : null;
    mutationObserver?.observe(mainEl, { childList: true, subtree: true });

    return () => {
      mutationObserver?.disconnect();
      observer.disconnect();
      observed.forEach((el) => el.removeAttribute('data-scroll-fallback'));
    };
  }, [pathname, enabled]);
}
