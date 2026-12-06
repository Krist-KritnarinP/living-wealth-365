import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Dynamic SVG: Santa Sleigh + Galloping Reindeer + Twinkling Stardust Trail
 * Uses pure GPU transform/opacity sub-animations for silky 60fps motion.
 */
function MiniSantaSleighSvg() {
  return (
    <svg aria-hidden="true" viewBox="0 0 144 52" className="w-28 sm:w-36 h-auto drop-shadow-sm overflow-visible">
      {/* Twinkling Golden Stardust Trail */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-stardust 1.2s ease-out infinite' }}>
        <circle cx="14" cy="30" r="2.2" fill="#FFB53B" />
        <circle cx="24" cy="24" r="1.4" fill="#FFFFFF" />
      </g>
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-stardust 1.5s ease-out 0.5s infinite' }}>
        <circle cx="8" cy="22" r="1.8" fill="#FFB53B" />
        <circle cx="18" cy="36" r="1.5" fill="#FFFFFF" />
      </g>

      {/* Golden Reins */}
      <path d="M64 26 Q84 20 100 22" stroke="#FFB53B" strokeWidth="1.3" fill="none" />

      {/* Galloping Reindeer */}
      <g
        className="lw-seasonal-submotion"
        style={{
          transformOrigin: '112px 24px',
          animation: 'lw-reindeer-gallop 0.72s ease-in-out infinite',
        }}
      >
        <g transform="translate(94, 10)">
          {/* Body */}
          <ellipse cx="15" cy="15" rx="9" ry="5" fill="#9A5B32" />
          {/* Neck & Head */}
          <ellipse cx="25" cy="9.5" rx="4.6" ry="3.8" fill="#9A5B32" />
          {/* Glowing Rudolph Nose */}
          <circle cx="29.8" cy="10" r="1.7" fill="#B62B1C" />
          {/* Antlers */}
          <path d="M23.5 5.5 L21 1 M23.5 5.5 L25.5 1.8 M25.5 5.5 L28 1" stroke="#5C341A" strokeWidth="1.2" strokeLinecap="round" />
          {/* Collar */}
          <path d="M20 12 Q22 14 23 11" stroke="#B62B1C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="22.5" cy="13.5" r="1.2" fill="#FFB53B" />
          {/* Striding Legs */}
          <path d="M10 19 L5 26 M13 19 L11 26 M18 19 L21 26 M21 19 L26 24" stroke="#7A4422" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </g>

      {/* Sleigh Runner */}
      <path d="M22 39 L68 39 Q75 39 77 31" stroke="#FFB53B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <line x1="34" y1="34" x2="34" y2="39" stroke="#FFB53B" strokeWidth="2" />
      <line x1="58" y1="34" x2="58" y2="39" stroke="#FFB53B" strokeWidth="2" />

      {/* Sleigh Body */}
      <path d="M24 22 C26 32, 35 35, 66 35 L70 24 C57 27, 46 25, 39 21 L24 22 Z" fill="#B62B1C" />
      <path d="M26 24 C36 27, 52 28, 68 25" stroke="#FFB53B" strokeWidth="1.4" fill="none" />

      {/* Overflowing Gift Sack */}
      <circle cx="36" cy="20" r="6.8" fill="#236449" />
      <rect x="31" y="12.5" width="4.5" height="4.5" rx="0.9" fill="#FFB53B" />
      <rect x="37" y="13.5" width="4" height="4" rx="0.8" fill="#B62B1C" stroke="#FFB53B" strokeWidth="0.6" />

      {/* Mini Santa */}
      <circle cx="52" cy="15.5" r="5" fill="#FDE2C8" />
      <path d="M46.5 13.5 C49 6.5, 57 6.5, 60.5 11 Z" fill="#B62B1C" />
      <circle cx="61" cy="11" r="1.9" fill="#FFFFFF" />
      <path d="M47.5 18 C48.5 23.5, 55.5 23.5, 56.5 18 Z" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Dynamic SVG: Swimming Golden & Crimson Lucky Dragon (Segmented Staggered Wave Motion)
 */
function MiniLuckyDragonSvg() {
  return (
    <svg aria-hidden="true" viewBox="0 0 154 52" className="w-32 sm:w-40 h-auto drop-shadow-sm overflow-visible">
      {/* Trailing Gold Sparkles */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-stardust 1.1s ease-out infinite' }}>
        <circle cx="10" cy="28" r="2.2" fill="#FFB53B" />
        <circle cx="18" cy="20" r="1.4" fill="#B62B1C" />
      </g>

      {/* Tail Segment (Wave A) */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-dragon-wave-a 1.1s ease-in-out infinite' }}>
        <path d="M8 28 L20 22 L17 32 Z" fill="#FFB53B" />
        <circle cx="24" cy="26" r="5" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.2" />
        <circle cx="35" cy="23" r="5.6" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.2" />
      </g>

      {/* Mid Body Segment (Wave B — opposite phase so dragon genuinely swims!) */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-dragon-wave-b 1.1s ease-in-out infinite' }}>
        <circle cx="48" cy="24" r="6.2" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.3" />
        <circle cx="61" cy="27" r="6.4" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.3" />
        <circle cx="74" cy="24" r="6.2" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.3" />
        {/* Tiny golden belly scales */}
        <path d="M46 27 Q60 32 75 27" stroke="#FFB53B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>

      {/* Front Neck & Head Segment (Wave A) */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-dragon-wave-a 1.1s ease-in-out 0.15s infinite' }}>
        <circle cx="87" cy="22" r="6" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.3" />
        <circle cx="99" cy="21" r="5.8" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.3" />
        <g transform="translate(101, 10)">
          <ellipse cx="14" cy="11" rx="11" ry="8" fill="#B62B1C" />
          <ellipse cx="23" cy="13" rx="6" ry="4.4" fill="#FFB53B" />
          {/* Horns */}
          <path d="M9 5 L3 0 M13 4 L10 -1" stroke="#FFB53B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Expressive Eye */}
          <circle cx="15.5" cy="9" r="2.1" fill="#FFFFFF" />
          <circle cx="16.2" cy="9" r="1.1" fill="#18283B" />
          {/* Flowing Whisker */}
          <path d="M25 14 Q32 11 37 16" stroke="#FFB53B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      </g>

      {/* Floating Pearl of Prosperity ahead of the dragon */}
      <g className="lw-seasonal-submotion" style={{ animation: 'lw-dragon-wave-b 1.4s ease-in-out infinite' }}>
        <circle cx="146" cy="18" r="4" fill="#FFB53B" />
        <circle cx="145" cy="17" r="1.3" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

/**
 * Tiny parachute gift box (Christmas) or lucky red envelope (CNY) dropped during flyby
 */
function FallingGiftSvg({ theme, color = '#B62B1C' }) {
  if (theme === 'CHRISTMAS') {
    return (
      <svg aria-hidden="true" viewBox="0 0 22 28" className="w-5 h-6 drop-shadow-xs">
        {/* Mini Parachute Canopy */}
        <path d="M3 10 C3 3, 19 3, 19 10 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
        <line x1="5" y1="10" x2="9" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
        <line x1="17" y1="10" x2="13" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
        {/* Gift Box */}
        <rect x="6.5" y="16" width="9" height="9" rx="1.6" fill={color} />
        <line x1="11" y1="16" x2="11" y2="25" stroke="#FFB53B" strokeWidth="1.6" />
        <line x1="6.5" y1="20.5" x2="15.5" y2="20.5" stroke="#FFB53B" strokeWidth="1.6" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 18 22" className="w-4 h-5 drop-shadow-xs">
      <rect x="2" y="2" width="14" height="18" rx="2.5" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.2" />
      <path d="M2 7 Q9 12 16 7" stroke="#FFB53B" strokeWidth="1.2" fill="none" />
      <circle cx="9" cy="10" r="2.2" fill="#FFB53B" />
    </svg>
  );
}

/**
 * Tiny perched character sitting on a random button shoulder with spring-in entrance
 */
function MiniPerchedCharacter({ theme }) {
  if (theme === 'CHRISTMAS') {
    return (
      <svg aria-hidden="true" viewBox="0 0 36 36" className="w-8 h-8 drop-shadow-xs">
        <path d="M8 15 C11 5, 22 4, 29 10 C24 11, 23 13, 24 15 Z" fill="#B62B1C" />
        <circle cx="29.5" cy="10" r="2.6" fill="#FFFFFF" />
        <rect x="7" y="13.5" width="18" height="3.8" rx="1.9" fill="#FFFFFF" />
        <circle cx="16" cy="20.5" r="6.8" fill="#FDE2C8" />
        <circle cx="13.6" cy="19.5" r="1" fill="#18283B" />
        <circle cx="18.4" cy="19.5" r="1" fill="#18283B" />
        <circle cx="16" cy="21.3" r="1.4" fill="#B62B1C" />
        <path d="M9 22 C9 29, 13 32, 16 32 C19 32, 23 29, 23 22 C20 23.5, 18 23, 16 23.3 C14 23, 12 23.5, 9 22 Z" fill="#FFFFFF" />
        <circle cx="10" cy="31" r="2.2" fill="#B62B1C" />
        <circle cx="22" cy="31" r="2.2" fill="#B62B1C" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 38 34" className="w-9 h-8 drop-shadow-xs">
      <path d="M12 8 L8 2 M26 8 L30 2" stroke="#FFB53B" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="19" cy="18" rx="11" ry="9" fill="#B62B1C" />
      <ellipse cx="19" cy="22" rx="7.5" ry="4.5" fill="#FFB53B" />
      <circle cx="14.5" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="23.5" cy="16" r="2" fill="#FFFFFF" />
      <circle cx="14.8" cy="16" r="1" fill="#18283B" />
      <circle cx="23.2" cy="16" r="1" fill="#18283B" />
      <circle cx="11" cy="28" r="2.4" fill="#FFB53B" />
      <circle cx="27" cy="28" r="2.4" fill="#FFB53B" />
    </svg>
  );
}

/**
 * SeasonalCameos — Renders:
 * 1) Rare random curved sky flyby (Santa dropping parachute gifts OR swimming Lucky Dragon)
 *    — unmounts completely during idle cooldown so CPU usage is 0% between cameos.
 * 2) Random tiny perched Santa/Dragon sitting on 1-2 visible primary buttons per page
 *    (tracked via getBoundingClientRect in a pointer-events-none fixed layer — zero DOM mutation)
 */
export default function SeasonalCameos({ theme, showFlyby = true, showPerch = true }) {
  const location = useLocation();
  const [flyby, setFlyby] = useState(null);
  const [perches, setPerches] = useState([]);
  const targetsRef = useRef([]);
  const perchLayerRef = useRef(null);

  // 1. Rare Random Flyby Scheduler (first after 5-8s, then every 28-44s)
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
        const topPct = Math.round(12 + Math.random() * 22);
        const durationSec = theme === 'CHRISTMAS' ? 12 : 11;
        const id = Date.now();
        setFlyby({ id, ltr, topPct, durationSec });

        clearTimer = window.setTimeout(() => {
          if (!cancelled) {
            setFlyby(null);
            scheduleNext(28000 + Math.round(Math.random() * 16000));
          }
        }, durationSec * 1000 + 400);
      }, delayMs);
    };

    scheduleNext(5000 + Math.round(Math.random() * 3000));

    return () => {
      cancelled = true;
      if (spawnTimer) window.clearTimeout(spawnTimer);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [theme, showFlyby]);

  // 2. Random Button Perch Picker — positioned in document-relative absolute space
  // so characters stay 100% glued to buttons during 60/120Hz scrolling with ZERO scroll lag.
  useEffect(() => {
    if (!showPerch || (theme !== 'CHRISTMAS' && theme !== 'CHINESE_NEW_YEAR')) {
      targetsRef.current = [];
      return undefined;
    }

    let rafId = null;

    const syncPositions = () => {
      const layer = perchLayerRef.current;
      if (!layer) return;
      const layerRect = layer.getBoundingClientRect();
      const next = [];

      for (let i = 0; i < targetsRef.current.length; i += 1) {
        const entry = targetsRef.current[i];
        if (!entry.el || !document.body.contains(entry.el)) continue;
        const rect = entry.el.getBoundingClientRect();
        if (rect.width < 90 || rect.height < 32) continue;

        const left =
          entry.side === 'right'
            ? rect.right - layerRect.left - 34
            : rect.left - layerRect.left + 10;
        const top = rect.top - layerRect.top - 24;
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

      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      const pickCount = candidates.length >= 3 ? 2 : 1;
      targetsRef.current = shuffled.slice(0, pickCount).map((el, idx) => ({
        key: `${location.pathname}-${idx}`,
        el,
        side: Math.random() > 0.5 ? 'right' : 'left',
      }));
      syncPositions();
    };

    const pickTimer = window.setTimeout(pickRandomButtons, 450);

    const onResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncPositions();
      });
    };

    window.addEventListener('resize', onResize, { passive: true });
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && perchLayerRef.current) {
      ro = new ResizeObserver(onResize);
      ro.observe(perchLayerRef.current);
    }

    return () => {
      window.clearTimeout(pickTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
    };
  }, [theme, showPerch, location.pathname]);

  return (
    <>
      {/* 1. Rare Dynamic Sky Flyby Cameo (viewport-fixed) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden print:hidden">
        {showFlyby && flyby && (
          <div
            key={flyby.id}
            className="lw-seasonal-flyby absolute left-0"
            style={{
              top: `${flyby.topPct}%`,
              animation: `${flyby.ltr ? 'lw-fly-ltr' : 'lw-fly-rtl'} ${flyby.durationSec}s cubic-bezier(0.37, 0, 0.63, 1) forwards`,
              willChange: 'transform, opacity',
            }}
          >
            <div className="relative">
              {theme === 'CHRISTMAS' ? <MiniSantaSleighSvg /> : <MiniLuckyDragonSvg />}

              {/* Swaying Parachute Gift Drops (Christmas) or Lucky Red Envelopes (CNY) */}
              <div
                className="lw-seasonal-gift absolute left-7 top-7"
                style={{ animation: 'lw-gift-drop 3.4s ease-in-out 2.1s forwards', opacity: 0 }}
              >
                <FallingGiftSvg theme={theme} color="#B62B1C" />
              </div>
              <div
                className="lw-seasonal-gift absolute left-5 top-7"
                style={{ animation: 'lw-gift-drop 3.6s ease-in-out 5.6s forwards', opacity: 0 }}
              >
                <FallingGiftSvg theme={theme} color="#236449" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Random Tiny Characters Glued to Buttons (document-absolute — 0ms scroll lag) */}
      <div
        ref={perchLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden print:hidden"
      >
        {showPerch &&
          perches.map((p) => (
            <div
              key={p.key}
              className="lw-seasonal-perch absolute"
              style={{
                left: `${p.left}px`,
                top: `${p.top}px`,
                animation: 'lw-perch-enter 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards, lw-perch-bob 3.2s ease-in-out 0.45s infinite',
              }}
            >
              <MiniPerchedCharacter theme={theme} />
            </div>
          ))}
      </div>
    </>
  );
}
