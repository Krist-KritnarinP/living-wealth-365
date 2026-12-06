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
            ? rect.right - layerRect.left - 34
            : rect.left - layerRect.left + 8;
        const top = rect.top - layerRect.top - 22;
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
            {/* Inner continuous sine-wave soar + live GPU puppet body motion */}
            <div
              className="lw-seasonal-submotion relative"
              style={{ animation: 'lw-soar-y 2.8s ease-in-out infinite' }}
            >
              {theme === 'CHRISTMAS' ? (
                /* Half-size Santa Sleigh: Sleigh rocks smoothly + Reindeer actively gallops */
                <div className="relative w-20 sm:w-24 aspect-2/1 select-none">
                  <img
                    src={flybySrc}
                    alt=""
                    decoding="async"
                    className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
                    style={{
                      clipPath: 'inset(0 43% 0 0)',
                      transformOrigin: '30% 60%',
                      animation: 'lw-sleigh-glide 0.9s ease-in-out infinite',
                    }}
                  />
                  <img
                    src={flybySrc}
                    alt=""
                    decoding="async"
                    className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
                    style={{
                      clipPath: 'inset(0 0 0 54%)',
                      transformOrigin: '75% 60%',
                      animation: 'lw-reindeer-stride 0.56s ease-in-out infinite',
                    }}
                  />
                </div>
              ) : (
                /* Half-size Imperial Dragon: 4-slice traveling sine-wave swimming spine */
                <div className="relative w-24 sm:w-28 aspect-[2.36/1] select-none">
                  {[
                    { clip: 'inset(0 73% 0 0)', delay: '0s', origin: '15% 50%' },
                    { clip: 'inset(0 48% 0 24%)', delay: '-0.18s', origin: '40% 50%' },
                    { clip: 'inset(0 24% 0 49%)', delay: '-0.36s', origin: '65% 50%' },
                    { clip: 'inset(0 0 0 73%)', delay: '-0.54s', origin: '85% 50%' },
                  ].map((slice) => (
                    <img
                      key={slice.delay}
                      src={flybySrc}
                      alt=""
                      decoding="async"
                      className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
                      style={{
                        clipPath: slice.clip,
                        transformOrigin: slice.origin,
                        animation: `lw-dragon-swim 0.85s ease-in-out ${slice.delay} infinite`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Swaying Parachute Gift Drops (Christmas) or Lucky Red Envelopes (CNY) */}
              <div
                className="lw-seasonal-gift absolute left-4 top-6"
                style={{ animation: 'lw-gift-drop 3.2s ease-in-out 2.0s forwards', opacity: 0 }}
              >
                <FallingGiftSvg theme={theme} color="#B62B1C" />
              </div>
              <div
                className="lw-seasonal-gift absolute left-3 top-6"
                style={{ animation: 'lw-gift-drop 3.4s ease-in-out 5.2s forwards', opacity: 0 }}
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
                className="w-7 sm:w-8 h-auto drop-shadow-xs select-none"
              />
            </div>
          ))}
      </div>
    </>
  );
}
