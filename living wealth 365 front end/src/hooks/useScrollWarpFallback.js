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
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-scroll-fallback', 'visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -40px 0px' }
    );

    const scanAndObserve = () => {
      const nodes = document.querySelectorAll(FALLBACK_SELECTOR);
      for (const el of nodes) {
        if (observed.has(el)) continue;
        if (el.querySelector('[class*="sticky"], .modal-open, [role="dialog"]')) continue;
        observed.add(el);
        const rect = el.getBoundingClientRect();
        const initiallyVisible = rect.top < window.innerHeight * 0.85;
        el.setAttribute('data-scroll-fallback', initiallyVisible ? 'visible' : 'pending');
        if (!initiallyVisible) {
          observer.observe(el);
        }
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
