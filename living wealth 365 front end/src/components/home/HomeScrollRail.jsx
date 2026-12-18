import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { resolveScrollRailState } from '../../utils/homeChapters';

/**
 * HomeScrollRail — Minimalist left-edge chapter progress rail for desktop (xl+).
 * - Updates continuous progress fill on the GPU compositor via rAF (zero per-pixel React re-renders).
 * - Shows current chapter + next upcoming section ("ถัดไป ↓") and supports click-to-jump.
 * - Also activates a lightweight IntersectionObserver fallback for `.home-scroll-stage`
 *   only when the browser does not support native CSS Scroll-Driven Animations.
 */
export default function HomeScrollRail({ chapters = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const progressBarRef = useRef(null);
  const activeIdxRef = useRef(0);

  // Sync active chapter & smooth GPU progress bar on scroll
  useEffect(() => {
    if (chapters.length === 0) return undefined;

    let rafId = null;

    const measure = () => {
      rafId = null;
      const doc = document.documentElement;
      const scrollY = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, scrollY / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }

      // Active section: last chapter whose top has crossed 38% of viewport height
      const pivotY = window.innerHeight * 0.38;
      let nextIdx = 0;
      for (let i = 0; i < chapters.length; i += 1) {
        const el = document.getElementById(chapters[i].id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= pivotY) {
          nextIdx = i;
        }
      }

      // Snap to last chapter once scrolled near the very bottom
      if (scrollY + window.innerHeight >= doc.scrollHeight - 40) {
        nextIdx = chapters.length - 1;
      }

      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    };

    const scheduleMeasure = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [chapters]);

  // Progressive fallback for older browsers without CSS `animation-timeline: view()`
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const supportsNativeScrollDriven =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    if (supportsNativeScrollDriven) return undefined;

    const nodes = Array.from(document.querySelectorAll('.home-scroll-stage'));
    if (nodes.length === 0) return undefined;

    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.setAttribute(
        'data-scroll-fallback',
        rect.top < window.innerHeight * 0.9 ? 'visible' : 'pending'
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
  }, [chapters]);

  if (chapters.length < 2) return null;

  const { activeIndex: safeIndex, nextChapter } = resolveScrollRailState(chapters, {
    activeIndex,
  });

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleNextOrTop = () => {
    if (nextChapter) {
      jumpTo(nextChapter.id);
    } else {
      jumpTo(chapters[0].id);
    }
  };

  return (
    <nav
      aria-label="สารบัญการเลื่อนหน้าแรก"
      className="fixed left-2.5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col w-[104px] rounded-2xl bg-base-100/72 [[data-theme=zen-dark]_&]:bg-base-200/72 backdrop-blur-md border border-base-300/60 shadow-xs px-2.5 py-3 select-none"
    >
      {/* Chapter Counter */}
      <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-base-content/55 pb-2 mb-2 border-b border-base-300/50 tabular-nums">
        <span className="text-primary">
          {String(safeIndex + 1).padStart(2, '0')}
        </span>
        <span>/ {String(chapters.length).padStart(2, '0')}</span>
      </div>

      {/* Chapters + Smooth Flowing Progress Rail */}
      <div className="relative pl-3 space-y-2.5">
        {/* Background Track */}
        <span
          aria-hidden="true"
          className="absolute left-[3px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-base-content/12"
        />
        {/* GPU-Composited Flowing Fill */}
        <span
          ref={progressBarRef}
          aria-hidden="true"
          style={{ transform: 'scaleY(0)' }}
          className="absolute left-[3px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-linear-to-b from-primary via-secondary to-primary origin-top will-change-transform"
        />

        {chapters.map((chapter, idx) => {
          const isActive = idx === safeIndex;
          const isNext = idx === safeIndex + 1;
          const isPassed = idx < safeIndex;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jumpTo(chapter.id)}
              aria-current={isActive ? 'location' : undefined}
              className="group relative w-full text-left flex items-center gap-1.5 py-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
            >
              {/* Node Dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-3 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-2 h-4 bg-primary shadow-xs ring-2 ring-primary/20'
                    : isPassed
                      ? 'w-2 h-2 bg-secondary'
                      : isNext
                        ? 'w-2 h-2 bg-primary/50 group-hover:bg-primary'
                        : 'w-1.5 h-1.5 ml-[1px] bg-base-content/25 group-hover:bg-primary/60'
                }`}
              />

              {/* Compact Label */}
              <span
                className={`text-[11px] leading-tight truncate transition-colors duration-200 ${
                  isActive
                    ? 'font-extrabold text-primary'
                    : isNext
                      ? 'font-semibold text-base-content/75 group-hover:text-primary'
                      : 'font-medium text-base-content/50 group-hover:text-primary'
                }`}
              >
                {chapter.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Upcoming Next-Section Preview Button */}
      <button
        type="button"
        onClick={handleNextOrTop}
        className="mt-3 pt-2 border-t border-base-300/50 text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
      >
        <span className="flex items-center gap-1 text-[10px] font-bold text-secondary">
          {nextChapter ? (
            <>
              <span>ถัดไป</span>
              <ArrowDown
                className="w-3 h-3 transition-transform duration-200 group-hover:translate-y-0.5 shrink-0"
                aria-hidden="true"
              />
            </>
          ) : (
            <>
              <span>ขึ้นบน</span>
              <ArrowUp
                className="w-3 h-3 transition-transform duration-200 group-hover:-translate-y-0.5 shrink-0"
                aria-hidden="true"
              />
            </>
          )}
        </span>
        <span className="block text-[11px] font-bold text-primary truncate mt-0.5 group-hover:text-secondary transition-colors">
          {nextChapter ? nextChapter.label : chapters[0].label}
        </span>
      </button>
    </nav>
  );
}
