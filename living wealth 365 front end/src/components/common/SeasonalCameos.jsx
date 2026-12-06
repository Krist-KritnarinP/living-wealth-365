import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Tiny parachute gift box (Christmas) or lucky red envelope (CNY) dropped during flyby
 */
function FallingGiftSvg({ theme, color = '#B62B1C' }) {
  if (theme === 'CHRISTMAS') {
    return (
      <svg aria-hidden="true" viewBox="0 0 22 28" className="w-5 h-6 drop-shadow-xs">
        <path d="M3 10 C3 3, 19 3, 19 10 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
        <line x1="5" y1="10" x2="9" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
        <line x1="17" y1="10" x2="13" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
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
 * SeasonalCameos — Renders:
 * 1) Rare random single-sweep continuous sky flyby (linear horizontal glide + smooth sine-wave vertical float,
 *    zero mid-flight stepping/pausing) using studio-illustrated transparent PNGs
 * 2) Random tiny perched Santa/Dragon sitting on 1-2 visible primary buttons per page
 *    (anchored in document-relative absolute space for 0ms scroll lag)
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
        const durationSec = theme === 'CHRISTMAS' ? 11 : 10;
        const id = Date.now();
        setFlyby({ id, ltr, topPct, durationSec });

        clearTimer = window.setTimeout(() => {
          if (!cancelled) {
            setFlyby(null);
            scheduleNext(28000 + Math.round(Math.random() * 16000));
          }
        }, durationSec * 1000 + 300);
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
            ? rect.right - layerRect.left - 44
            : rect.left - layerRect.left + 8;
        const top = rect.top - layerRect.top - 30;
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

  const flybySrc =
    theme === 'CHRISTMAS' ? '/seasonal/santa-sleigh.png' : '/seasonal/lucky-dragon.png';
  const perchSrc =
    theme === 'CHRISTMAS' ? '/seasonal/perch-santa.png' : '/seasonal/perch-dragon.png';

  return (
    <>
      {/* 1. Rare Single-Sweep Sky Flyby Cameo (viewport-fixed) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden print:hidden">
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
            {/* Inner continuous sine-wave soar (separate from linear X glide = 0 stuttering) */}
            <div
              className="lw-seasonal-submotion relative"
              style={{ animation: 'lw-soar-y 2.8s ease-in-out infinite' }}
            >
              <img
                src={flybySrc}
                alt=""
                decoding="async"
                className={
                  theme === 'CHRISTMAS'
                    ? 'w-32 sm:w-44 h-auto drop-shadow-sm select-none'
                    : 'w-36 sm:w-48 h-auto drop-shadow-sm select-none'
                }
              />

              {/* Swaying Parachute Gift Drops (Christmas) or Lucky Red Envelopes (CNY) */}
              <div
                className="lw-seasonal-gift absolute left-8 top-10"
                style={{ animation: 'lw-gift-drop 3.4s ease-in-out 2.0s forwards', opacity: 0 }}
              >
                <FallingGiftSvg theme={theme} color="#B62B1C" />
              </div>
              <div
                className="lw-seasonal-gift absolute left-6 top-10"
                style={{ animation: 'lw-gift-drop 3.6s ease-in-out 5.4s forwards', opacity: 0 }}
              >
                <FallingGiftSvg theme={theme} color="#236449" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Random Tiny Studio Characters Glued to Buttons (document-absolute — 0ms scroll lag) */}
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
              <img
                src={perchSrc}
                alt=""
                decoding="async"
                className="w-10 h-auto drop-shadow-xs select-none"
              />
            </div>
          ))}
      </div>
    </>
  );
}
