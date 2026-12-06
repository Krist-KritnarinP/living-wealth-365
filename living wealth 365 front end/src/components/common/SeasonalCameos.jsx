import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Tiny crisp SVG: Santa Sleigh + Reindeer (Christmas flyby)
 */
function MiniSantaSleighSvg() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 44" className="w-24 sm:w-28 h-auto drop-shadow-sm">
      {/* Reins */}
      <path d="M52 24 Q72 20 88 21" stroke="#FFB53B" strokeWidth="1.2" fill="none" />
      {/* Tiny Reindeer */}
      <g transform="translate(82, 10)">
        <ellipse cx="14" cy="14" rx="8" ry="4.5" fill="#9A5B32" />
        <circle cx="23" cy="9" r="3.8" fill="#9A5B32" />
        {/* Red Rudolph nose */}
        <circle cx="27" cy="9.5" r="1.4" fill="#B62B1C" />
        {/* Antlers */}
        <path d="M22 5 L20 1 M22 5 L24 2 M24 5 L26 1" stroke="#5C341A" strokeWidth="1.1" strokeLinecap="round" />
        {/* Legs */}
        <path d="M9 18 L6 24 M12 18 L11 24 M17 18 L19 24 M20 18 L23 23" stroke="#7A4422" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* Sleigh Runner */}
      <path d="M12 34 L54 34 Q61 34 62 28" stroke="#FFB53B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <line x1="22" y1="30" x2="22" y2="34" stroke="#FFB53B" strokeWidth="1.8" />
      <line x1="46" y1="30" x2="46" y2="34" stroke="#FFB53B" strokeWidth="1.8" />
      {/* Sleigh Body */}
      <path d="M14 20 C16 29, 24 31, 52 31 L56 22 C44 24, 34 22, 28 19 L14 20 Z" fill="#B62B1C" />
      {/* Gift Sack */}
      <circle cx="25" cy="18" r="6" fill="#236449" />
      <rect x="21" y="12" width="4" height="4" rx="0.8" fill="#FFB53B" />
      {/* Mini Santa */}
      <circle cx="40" cy="14" r="4.5" fill="#FDE2C8" />
      <path d="M35 12 C37 6, 44 6, 47 10 Z" fill="#B62B1C" />
      <circle cx="47.5" cy="10" r="1.6" fill="#FFFFFF" />
      <path d="M36 16 C37 21, 43 21, 44 16 Z" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Tiny crisp SVG: Undulating Golden & Crimson Lucky Dragon (Chinese New Year flyby)
 */
function MiniLuckyDragonSvg() {
  return (
    <svg aria-hidden="true" viewBox="0 0 132 46" className="w-28 sm:w-32 h-auto drop-shadow-sm">
      {/* Flowing Dragon Body */}
      <path
        d="M10 26 Q24 12, 38 24 T66 22 T94 20"
        stroke="#B62B1C"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M10 26 Q24 12, 38 24 T66 22 T94 20"
        stroke="#FFB53B"
        strokeWidth="2.4"
        strokeDasharray="4 6"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tail flame */}
      <path d="M4 27 L12 22 L10 30 Z" fill="#FFB53B" />
      {/* Dragon Head */}
      <g transform="translate(92, 10)">
        <ellipse cx="14" cy="11" rx="10" ry="7.5" fill="#B62B1C" />
        <ellipse cx="22" cy="13" rx="5.5" ry="4" fill="#FFB53B" />
        {/* Horns */}
        <path d="M9 5 L4 1 M13 4 L10 0" stroke="#FFB53B" strokeWidth="2" strokeLinecap="round" />
        {/* Eye */}
        <circle cx="15" cy="9" r="1.8" fill="#FFFFFF" />
        <circle cx="15.6" cy="9" r="0.9" fill="#18283B" />
        {/* Whisker */}
        <path d="M24 14 Q30 12 34 16" stroke="#FFB53B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </g>
      {/* Floating Pearl of Prosperity */}
      <circle cx="126" cy="16" r="3" fill="#FFB53B" />
    </svg>
  );
}

/**
 * Tiny perched character sitting on a random button shoulder
 */
function MiniPerchedCharacter({ theme }) {
  if (theme === 'CHRISTMAS') {
    return (
      <svg aria-hidden="true" viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-xs">
        {/* Hat */}
        <path d="M8 15 C11 5, 22 4, 29 10 C24 11, 23 13, 24 15 Z" fill="#B62B1C" />
        <circle cx="29.5" cy="10" r="2.6" fill="#FFFFFF" />
        <rect x="7" y="13.5" width="18" height="3.8" rx="1.9" fill="#FFFFFF" />
        {/* Face */}
        <circle cx="16" cy="20.5" r="6.8" fill="#FDE2C8" />
        <circle cx="13.6" cy="19.5" r="1" fill="#18283B" />
        <circle cx="18.4" cy="19.5" r="1" fill="#18283B" />
        <circle cx="16" cy="21.3" r="1.4" fill="#B62B1C" />
        {/* Beard */}
        <path d="M9 22 C9 29, 13 32, 16 32 C19 32, 23 29, 23 22 C20 23.5, 18 23, 16 23.3 C14 23, 12 23.5, 9 22 Z" fill="#FFFFFF" />
        {/* Tiny paws gripping button edge */}
        <circle cx="10" cy="31" r="2.2" fill="#B62B1C" />
        <circle cx="22" cy="31" r="2.2" fill="#B62B1C" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 38 34" className="w-9 h-8 drop-shadow-xs">
      {/* Mini Lucky Dragon Head peeking over button */}
      <path d="M12 8 L8 2 M26 8 L30 2" stroke="#FFB53B" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="19" cy="18" rx="11" ry="9" fill="#B62B1C" />
      <ellipse cx="19" cy="22" rx="7.5" ry="4.5" fill="#FFB53B" />
      <circle cx="14.5" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="23.5" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="14.8" cy="16" r="1" fill="#18283B" />
      <circle cx="23.2" cy="16" r="1" fill="#18283B" />
      {/* Tiny golden claws resting on edge */}
      <circle cx="11" cy="28" r="2.4" fill="#FFB53B" />
      <circle cx="27" cy="28" r="2.4" fill="#FFB53B" />
    </svg>
  );
}

/**
 * SeasonalCameos — Renders:
 * 1) Rare random sky flyby (Santa dropping tiny gifts OR Lucky Dragon with gold sparkles)
 * 2) Random tiny perched Santa/Dragon sitting on 1-2 visible primary buttons per page
 *    (tracked via getBoundingClientRect in a pointer-events-none fixed layer — zero DOM mutation)
 */
export default function SeasonalCameos({ theme, showFlyby = true, showPerch = true }) {
  const location = useLocation();
  const [flyby, setFlyby] = useState(null);
  const [perches, setPerches] = useState([]);
  const targetsRef = useRef([]);

  // 1. Rare Random Flyby Scheduler (first after 6-9s, then every 28-44s)
  useEffect(() => {
    if (!showFlyby || (theme !== 'CHRISTMAS' && theme !== 'CHINESE_NEW_YEAR')) {
      return undefined;
    }

    let spawnTimer = null;
    let clearTimer = null;
    let cancelled = false;

    const scheduleNext = (delayMs) => {
      spawnTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (document.hidden) {
          scheduleNext(15000);
          return;
        }
        const ltr = Math.random() > 0.45;
        const topPct = Math.round(12 + Math.random() * 24); // 12% - 36% from top
        const durationSec = theme === 'CHRISTMAS' ? 11 : 10;
        const id = Date.now();
        setFlyby({ id, ltr, topPct, durationSec });

        clearTimer = window.setTimeout(() => {
          if (!cancelled) {
            setFlyby(null);
            // Random calm cooldown: 28 - 44 seconds so it feels delightful, never cluttered
            scheduleNext(28000 + Math.round(Math.random() * 16000));
          }
        }, durationSec * 1000 + 400);
      }, delayMs);
    };

    scheduleNext(6000 + Math.round(Math.random() * 3500));

    return () => {
      cancelled = true;
      if (spawnTimer) window.clearTimeout(spawnTimer);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [theme, showFlyby]);

  // 2. Random Button Perch Picker (picks 1-2 visible buttons inside <main> per route)
  useEffect(() => {
    if (!showPerch || (theme !== 'CHRISTMAS' && theme !== 'CHINESE_NEW_YEAR')) {
      targetsRef.current = [];
      return undefined;
    }

    let rafId = null;

    const syncPositions = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const next = [];

      for (let i = 0; i < targetsRef.current.length; i += 1) {
        const entry = targetsRef.current[i];
        if (!entry.el || !document.body.contains(entry.el)) continue;
        const rect = entry.el.getBoundingClientRect();
        const visible =
          rect.width >= 90 &&
          rect.height >= 32 &&
          rect.bottom > 64 &&
          rect.top < vh - 20 &&
          rect.right > 0 &&
          rect.left < vw;
        if (!visible) continue;

        const left =
          entry.side === 'right'
            ? Math.min(vw - 40, rect.right - 34)
            : Math.max(8, rect.left + 10);
        const top = rect.top - 24;
        next.push({ key: entry.key, left, top });
      }
      setPerches(next);
    };

    const pickRandomButtons = () => {
      const candidates = Array.from(
        document.querySelectorAll('main a.btn-primary, main button.btn-primary')
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width >= 90 && rect.height >= 32;
      });

      if (candidates.length === 0) {
        targetsRef.current = [];
        setPerches([]);
        return;
      }

      // Shuffle candidates and pick 1 (or 2 if >= 3 buttons exist)
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      const pickCount = candidates.length >= 3 ? 2 : 1;
      targetsRef.current = shuffled.slice(0, pickCount).map((el, idx) => ({
        key: `${location.pathname}-${idx}`,
        el,
        side: Math.random() > 0.5 ? 'right' : 'left',
      }));
      syncPositions();
    };

    const pickTimer = window.setTimeout(pickRandomButtons, 500);

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncPositions();
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.clearTimeout(pickTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [theme, showPerch, location.pathname]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden print:hidden">
      {/* 1. Rare Sky Flyby Cameo */}
      {showFlyby && flyby && (
        <div
          key={flyby.id}
          className="lw-seasonal-flyby absolute left-0"
          style={{
            top: `${flyby.topPct}%`,
            animation: `${flyby.ltr ? 'lw-fly-ltr' : 'lw-fly-rtl'} ${flyby.durationSec}s linear forwards`,
            willChange: 'transform, opacity',
          }}
        >
          <div className="relative">
            {theme === 'CHRISTMAS' ? <MiniSantaSleighSvg /> : <MiniLuckyDragonSvg />}

            {/* Tiny trailing gift drops (Christmas) or gold sparkles (CNY) */}
            {theme === 'CHRISTMAS' ? (
              <>
                <span
                  className="lw-seasonal-gift absolute left-6 top-6 w-3.5 h-3.5 rounded-[3px] bg-[#B62B1C] border border-[#FFB53B] block shadow-xs"
                  style={{ animation: 'lw-gift-drop 2.6s ease-in 2.2s forwards', opacity: 0 }}
                />
                <span
                  className="lw-seasonal-gift absolute left-4 top-6 w-3.5 h-3.5 rounded-[3px] bg-[#236449] border border-[#FFB53B] block shadow-xs"
                  style={{ animation: 'lw-gift-drop 2.8s ease-in 5.4s forwards', opacity: 0 }}
                />
              </>
            ) : (
              <>
                <span
                  className="lw-seasonal-gift absolute left-2 top-5 w-2.5 h-2.5 rounded-full bg-[#FFB53B] block shadow-xs"
                  style={{ animation: 'lw-gift-drop 2.2s ease-out 1.8s forwards', opacity: 0 }}
                />
                <span
                  className="lw-seasonal-gift absolute left-4 top-5 w-3 h-3.5 rounded-[2px] bg-[#B62B1C] border border-[#FFB53B] block shadow-xs"
                  style={{ animation: 'lw-gift-drop 2.5s ease-out 4.8s forwards', opacity: 0 }}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. Random Tiny Characters Perched on Buttons */}
      {showPerch &&
        perches.map((p) => (
        <div
          key={p.key}
          className="lw-seasonal-perch fixed"
          style={{
            left: `${p.left}px`,
            top: `${p.top}px`,
            animation: 'lw-perch-bob 3.2s ease-in-out infinite',
          }}
        >
          <MiniPerchedCharacter theme={theme} />
        </div>
      ))}
    </div>
  );
}
