import { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Presentation,
  BookOpen,
  Compass,
  MessageCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { resolveScrollRailState } from '../../utils/homeChapters';

const CHAPTER_ICONS = {
  hero: Sparkles,
  workshops: Presentation,
  journal: BookOpen,
  offerings: Compass,
  connect: MessageCircle,
};

/**
 * HomeScrollRail — Sleek Apple Liquid Glass vertical icon pill along the left edge (xl+).
 * - Icon-only resting silhouette (48px wide, zero visual clutter) with floating glass tooltips on hover.
 * - Continuous GPU-composited progress spine updated via rAF (zero per-pixel React re-renders).
 * - Highlights current chapter + warm-gold preview ring on the next chapter + quick-next chevron.
 * - Includes lightweight IntersectionObserver fallback for older browsers lacking CSS view().
 */
export default function HomeScrollRail({ chapters = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const progressBarRef = useRef(null);
  const activeIdxRef = useRef(0);

  // Sync active chapter & smooth GPU progress spine on scroll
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

      const pivotY = window.innerHeight * 0.42;
      let nextIdx = 0;
      for (let i = 0; i < chapters.length; i += 1) {
        const el = document.getElementById(chapters[i].id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= pivotY) {
          nextIdx = i;
        }
      }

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
      { threshold: 0.14 }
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

  return (
    <nav
      aria-label="นำทางหมวดหมู่หน้าแรก"
      className="fixed left-0 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-center py-2 px-1 rounded-r-2xl rounded-l-none border-l-0 bg-base-100/72 [[data-theme=zen-dark]_&]:bg-base-200/76 backdrop-blur-xl border border-white/75 [[data-theme=zen-dark]_&]:border-white/12 shadow-[0_6px_22px_rgba(2,62,141,0.09)] select-none"
    >
      {/* Icon Nodes + Central Flowing Progress Spine */}
      <div className="relative flex flex-col items-center gap-1.5 py-0.5">
        {/* Background Hairline Track */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-[1.5px] rounded-full bg-base-content/10 pointer-events-none"
        />
        {/* GPU-Composited Flowing Fill */}
        <span
          ref={progressBarRef}
          aria-hidden="true"
          style={{ transform: 'scaleY(0)' }}
          className="absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-[1.5px] rounded-full bg-linear-to-b from-primary via-secondary to-primary origin-top will-change-transform pointer-events-none"
        />

        {chapters.map((chapter, idx) => {
          const Icon = CHAPTER_ICONS[chapter.iconKey] || Sparkles;
          const isActive = idx === safeIndex;
          const isNext = idx === safeIndex + 1;
          const isPassed = idx < safeIndex;

          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jumpTo(chapter.id)}
              aria-label={`${chapter.num} ${chapter.label}`}
              aria-current={isActive ? 'location' : undefined}
              className="group relative z-10 flex items-center justify-center w-7 h-7 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {/* Icon Circle Surface */}
              <span
                className={`flex items-center justify-center w-6 h-6 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'bg-primary text-primary-content shadow-sm shadow-primary/30 scale-110 ring-2 ring-primary/18'
                    : isNext
                      ? 'bg-base-100 [[data-theme=zen-dark]_&]:bg-base-300 text-primary ring-1 ring-secondary/80 group-hover:scale-108 group-hover:bg-secondary/15'
                      : isPassed
                        ? 'bg-base-100/95 [[data-theme=zen-dark]_&]:bg-base-300/90 text-primary/70 border border-primary/20 group-hover:scale-105 group-hover:text-primary'
                        : 'bg-base-100/80 [[data-theme=zen-dark]_&]:bg-base-300/70 text-base-content/40 border border-base-300/70 group-hover:scale-105 group-hover:text-primary group-hover:border-primary/30'
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
              </span>

              {/* Floating Apple Glass Tooltip Pill (reveals cleanly on hover/focus) */}
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-base-100/92 [[data-theme=zen-dark]_&]:bg-base-200/95 backdrop-blur-xl border border-white/80 [[data-theme=zen-dark]_&]:border-white/15 shadow-lg text-[11px] opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <span className="font-bold text-secondary tabular-nums">{chapter.num}</span>
                <span className="font-bold text-primary">{chapter.label}</span>
                {isActive && (
                  <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[9px] font-bold">
                    กำลังดู
                  </span>
                )}
                {isNext && (
                  <span className="px-1.5 py-0.5 rounded-full bg-secondary/18 text-secondary text-[9px] font-bold">
                    ถัดไป ↓
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hairline Divider */}
      <span
        aria-hidden="true"
        className="w-4 h-px bg-base-content/12 my-1.5"
      />

      {/* Quick Next-Section / Back-to-Top Icon Trigger */}
      <button
        type="button"
        onClick={() => jumpTo(nextChapter ? nextChapter.id : chapters[0].id)}
        aria-label={nextChapter ? `เลื่อนไปหมวดถัดไป: ${nextChapter.label}` : 'กลับขึ้นด้านบน'}
        className="group relative flex items-center justify-center w-6 h-6 rounded-full bg-secondary/14 hover:bg-secondary text-secondary hover:text-secondary-content transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {nextChapter ? (
          <ChevronDown
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        ) : (
          <ChevronUp
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        )}

        <span
          role="tooltip"
          className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-base-100/92 [[data-theme=zen-dark]_&]:bg-base-200/95 backdrop-blur-xl border border-white/80 [[data-theme=zen-dark]_&]:border-white/15 shadow-lg text-[11px] opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <span className="font-bold text-secondary">
            {nextChapter ? 'ถัดไป:' : 'ขึ้นบน:'}
          </span>
          <span className="font-bold text-primary">
            {nextChapter ? nextChapter.label : chapters[0].label}
          </span>
        </span>
      </button>
    </nav>
  );
}
