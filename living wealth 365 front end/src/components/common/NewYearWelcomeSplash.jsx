import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MAX_SCROLL_Y_FOR_SPLASH,
  shouldShowNewYearSplash,
  markNewYearSplashConsumed,
} from '../../utils/seasonalSplashGate';

const DISPLAY_MS = 2000;
const EXIT_MS = 440;
const REDUCED_EXIT_MS = 160;

// Option A (Gold Bell Minimalist 3D Goat): front-left waving leg separated cleanly at shoulder
const BODY_CLIP =
  'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 72%, 23% 69%, 23% 54%, 0% 45%)';
const LEG_CLIP = 'polygon(0% 44%, 27% 52%, 27% 71%, 0% 73%)';

/**
 * NewYearWelcomeSplash — Frameless Liquid Glass Floating Halo greeting (2.0s)
 * shown once per page load / reload on Home ('/') when NEW_YEAR_2027 theme is active.
 * Tap anywhere or press Escape to dismiss immediately.
 */
export default function NewYearWelcomeSplash({ theme, showAccents = true }) {
  const location = useLocation();
  const [phase, setPhase] = useState('idle'); // 'idle' | 'open' | 'closing' | 'done'

  const closingRef = useRef(false);
  const closeTimerRef = useRef(null);
  const unmountTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (unmountTimerRef.current) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearTimers();
    setPhase('closing');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    unmountTimerRef.current = window.setTimeout(
      () => setPhase('done'),
      prefersReduced ? REDUCED_EXIT_MS : EXIT_MS
    );
  }, [clearTimers]);

  // StrictMode-safe activation via rAF so dev double-mount never prematurely consumes the gate
  useEffect(() => {
    if (phase !== 'idle') return undefined;
    const scrollY = typeof window !== 'undefined' ? window.scrollY || 0 : 0;
    if (
      !shouldShowNewYearSplash({
        theme,
        showAccents,
        pathname: location.pathname,
        scrollY,
      })
    ) {
      if (
        theme === 'NEW_YEAR_2027' &&
        showAccents &&
        location.pathname === '/' &&
        scrollY >= MAX_SCROLL_Y_FOR_SPLASH
      ) {
        markNewYearSplashConsumed();
      }
      return undefined;
    }

    const rafId = requestAnimationFrame(() => {
      markNewYearSplashConsumed();
      setPhase('open');
    });
    return () => cancelAnimationFrame(rafId);
  }, [phase, theme, showAccents, location.pathname]);

  // Auto-dismiss after 2.0s, support Escape key, and close immediately if route leaves Home
  useEffect(() => {
    if (phase !== 'open') return undefined;

    if (location.pathname !== '/' || theme !== 'NEW_YEAR_2027' || !showAccents) {
      const rafId = requestAnimationFrame(dismiss);
      return () => cancelAnimationFrame(rafId);
    }

    closeTimerRef.current = window.setTimeout(dismiss, DISPLAY_MS);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase, location.pathname, theme, showAccents, dismiss]);

  // Cleanup any pending timers on unmount
  useEffect(() => clearTimers, [clearTimers]);

  if (phase !== 'open' && phase !== 'closing') return null;

  const isClosing = phase === 'closing';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="สวัสดีปีใหม่ 2027 ปีมะแม Living Wealth 365"
      data-closing={isClosing ? '' : undefined}
      onClick={dismiss}
      className="lw-ny-veil fixed inset-0 z-70 flex items-center justify-center p-6 cursor-pointer select-none print:hidden"
    >
      <div
        data-closing={isClosing ? '' : undefined}
        className="lw-ny-stage relative flex flex-col items-center text-center max-w-md w-full"
      >
        {/* Frameless Luminous Liquid-Glass Halo + Waving Minimalist Goat */}
        <div className="relative flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64">
          <div aria-hidden="true" className="lw-ny-halo absolute inset-0 rounded-full" />
          <div aria-hidden="true" className="lw-ny-ring absolute inset-5 rounded-full" />

          {/* 2-Layer GPU Puppet: Body + Independently Waving Front Leg (0 extra network bytes) */}
          <div
            className="lw-ny-goat-bob relative z-10 w-36 sm:w-44"
            style={{ aspectRatio: '480 / 590' }}
          >
            <img
              src="/seasonal/splash-goat-2027.webp"
              alt="น้องแพะน้อยปี 2027 ยกขาหน้าทักทาย"
              width={480}
              height={590}
              decoding="async"
              fetchPriority="high"
              className="lw-ny-goat-shadow absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{ clipPath: BODY_CLIP }}
            />
            <img
              src="/seasonal/splash-goat-2027.webp"
              alt=""
              aria-hidden="true"
              width={480}
              height={590}
              decoding="async"
              fetchPriority="high"
              className="lw-ny-leg-wave absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{ clipPath: LEG_CLIP }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="lw-ny-sparkle absolute top-[41%] -left-1.5 w-5 h-5 pointer-events-none"
            >
              <path
                d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z"
                fill="#FFB53B"
              />
            </svg>
          </div>
        </div>

        {/* Crisp Native Brand Typography */}
        <div className="-mt-1 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold tracking-widest uppercase border bg-white/75 border-primary/15 text-primary [[data-theme=zen-dark]_&]:bg-white/10 [[data-theme=zen-dark]_&]:border-[#FFD166]/35 [[data-theme=zen-dark]_&]:text-slate-100 backdrop-blur-md">
            Happy New Year • Year of the Goat
          </div>
          <div className="lw-ny-year text-5xl sm:text-6xl font-black tracking-tight leading-none">
            2027
          </div>
          <p className="text-xs sm:text-sm font-semibold text-base-content/80 pt-0.5">
            สวัสดีปีใหม่ปีมะแม • สุขภาพดี การเงินมั่นคง ตลอดปี 2570
          </p>

          {/* Subtle 2.0s Champagne Gold Progress Line */}
          <div
            aria-hidden="true"
            className="h-0.5 w-32 mx-auto rounded-full overflow-hidden mt-3 bg-primary/15 [[data-theme=zen-dark]_&]:bg-white/15"
          >
            <div className="lw-ny-progress h-full w-full" />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            className="sr-only focus:not-sr-only focus:inline-block focus:mt-2 focus:px-3 focus:py-1 focus:rounded-full focus:bg-primary focus:text-primary-content focus:text-xs"
          >
            เข้าสู่หน้าแรก
          </button>
        </div>
      </div>
    </div>
  );
}
