import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SUPPORTED_THEMES = new Set(['CHRISTMAS', 'CHINESE_NEW_YEAR', 'HALLOWEEN', 'SONGKRAN', 'NEW_YEAR_2027']);

const THEME_ASSETS = {
  CHRISTMAS: {
    flyby: '/seasonal/santa-sleigh.png',
    perch: '/seasonal/perch-santa.png',
    durationSec: 11,
  },
  CHINESE_NEW_YEAR: {
    flyby: '/seasonal/lucky-dragon.png',
    perch: '/seasonal/perch-dragon.png',
    durationSec: 10,
  },
  HALLOWEEN: {
    flyby: '/seasonal/halloween-witch.png',
    perch: '/seasonal/perch-pumpkin.png',
    durationSec: 10,
  },
  SONGKRAN: {
    flyby: '/seasonal/songkran-elephant.png',
    perch: '/seasonal/perch-songkran.png',
    durationSec: 11,
  },
  NEW_YEAR_2027: {
    flyby: null, // No flying character per New Year 2027 fireworks-focused design
    perch: '/seasonal/perch-goat-2027.png',
    durationSec: 0,
  },
};

/**
 * Tiny falling festive item dropped during flyby (parachute gift / red envelope / mini pumpkin / water drop)
 */
function FallingDropSvg({ theme, color = '#B62B1C' }) {
  if (theme === 'CHRISTMAS') {
    return (
      <svg aria-hidden="true" viewBox="0 0 22 28" className="w-4 h-5 drop-shadow-xs">
        <path d="M3 10 C3 3, 19 3, 19 10 Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
        <line x1="5" y1="10" x2="9" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
        <line x1="17" y1="10" x2="13" y2="16" stroke="#FFB53B" strokeWidth="0.8" />
        <rect x="6.5" y="16" width="9" height="9" rx="1.6" fill={color} />
        <line x1="11" y1="16" x2="11" y2="25" stroke="#FFB53B" strokeWidth="1.6" />
        <line x1="6.5" y1="20.5" x2="15.5" y2="20.5" stroke="#FFB53B" strokeWidth="1.6" />
      </svg>
    );
  }

  if (theme === 'CHINESE_NEW_YEAR') {
    return (
      <svg aria-hidden="true" viewBox="0 0 18 22" className="w-3.5 h-4 drop-shadow-xs">
        <rect x="2" y="2" width="14" height="18" rx="2.5" fill="#B62B1C" stroke="#FFB53B" strokeWidth="1.2" />
        <path d="M2 7 Q9 12 16 7" stroke="#FFB53B" strokeWidth="1.2" fill="none" />
        <circle cx="9" cy="10" r="2.2" fill="#FFB53B" />
      </svg>
    );
  }

  if (theme === 'HALLOWEEN') {
    const shade = color === '#B62B1C' ? '#F97316' : '#EA580C';
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 drop-shadow-xs">
        {/* Green stem */}
        <path d="M12 6 C12 3.5, 14 2.5, 15.5 3" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        {/* Plump pumpkin lobes */}
        <ellipse cx="8" cy="13.5" rx="4.5" ry="6.2" fill="#EA580C" />
        <ellipse cx="16" cy="13.5" rx="4.5" ry="6.2" fill="#EA580C" />
        <ellipse cx="12" cy="13.5" rx="4.8" ry="6.8" fill={shade} />
        {/* Friendly warm smiling eyes & smile */}
        <circle cx="9.6" cy="12.2" r="1.15" fill="#FEF08A" />
        <circle cx="14.4" cy="12.2" r="1.15" fill="#FEF08A" />
        <path d="M9.4 15.4 Q12 17.4 14.6 15.4" stroke="#FEF08A" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  // SONGKRAN: sparkling water droplet & jasmine
  return (
    <svg aria-hidden="true" viewBox="0 0 20 24" className="w-3.5 h-4 drop-shadow-xs">
      <path
        d="M10 2 Q17 11 10 20 Q3 11 10 2 Z"
        fill={color === '#B62B1C' ? '#38BDF8' : '#FFFFFF'}
        stroke="#023E8D"
        strokeWidth="0.6"
        strokeOpacity="0.35"
      />
    </svg>
  );
}

/**
 * Animated Multi-Slice GPU Puppet Rig for each seasonal flyby artwork
 * (zero extra network bytes — slices reuse the exact same cached PNG).
 */
function AnimatedFlybyPuppet({ theme, src }) {
  if (theme === 'CHRISTMAS') {
    return (
      <div className="relative w-20 sm:w-24 aspect-2/1 select-none">
        <img
          src={src}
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
          src={src}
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
    );
  }

  if (theme === 'CHINESE_NEW_YEAR') {
    return (
      <div className="relative w-24 sm:w-28 aspect-[2.36/1] select-none">
        {[
          { clip: 'inset(0 73% 0 0)', delay: '0s', origin: '15% 50%' },
          { clip: 'inset(0 48% 0 24%)', delay: '-0.18s', origin: '40% 50%' },
          { clip: 'inset(0 24% 0 49%)', delay: '-0.36s', origin: '65% 50%' },
          { clip: 'inset(0 0 0 73%)', delay: '-0.54s', origin: '85% 50%' },
        ].map((slice) => (
          <img
            key={slice.delay}
            src={src}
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
    );
  }

  if (theme === 'HALLOWEEN') {
    return (
      <div className="relative w-20 sm:w-24 aspect-[1.6/1] select-none">
        {/* Mini bat flock trailing behind the witch */}
        {[
          { cls: '-left-7 -top-2 w-4', delay: '0s' },
          { cls: '-left-4 top-5 w-3.5', delay: '-0.18s' },
          { cls: '-left-10 top-2.5 w-3', delay: '-0.34s' },
        ].map((bat) => (
          <svg
            key={bat.delay}
            aria-hidden="true"
            viewBox="0 0 28 14"
            className={`lw-seasonal-submotion absolute ${bat.cls} h-auto text-[#3B2358] [[data-theme=zen-dark]_&]:text-[#C4B5FD] opacity-85`}
            style={{ animation: `lw-bat-flap 0.42s ease-in-out ${bat.delay} infinite` }}
          >
            <path
              d="M14 5 C11 1.5, 5 1, 1 5 C4.5 6.5, 7 8.5, 9.5 8.5 L12 10 L14 11 L16 10 L18.5 8.5 C21 8.5, 23.5 6.5, 27 5 C23 1, 17 1.5, 14 5 Z"
              fill="currentColor"
            />
            <circle cx="14" cy="6.2" r="2.2" fill="currentColor" />
            <path d="M12.5 4.8 L13 2.6 L13.8 4.4 M14.2 4.4 L15 2.6 L15.5 4.8" fill="currentColor" />
          </svg>
        ))}
        {/* Broom tail & cape fluttering */}
        <img
          src={src}
          alt=""
          decoding="async"
          className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
          style={{
            clipPath: 'inset(0 54% 0 0)',
            transformOrigin: '40% 55%',
            animation: 'lw-dragon-swim 0.72s ease-in-out infinite',
          }}
        />
        {/* Witch & cat leaning into flight */}
        <img
          src={src}
          alt=""
          decoding="async"
          className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
          style={{
            clipPath: 'inset(0 0 0 42%)',
            transformOrigin: '60% 55%',
            animation: 'lw-sleigh-glide 0.9s ease-in-out infinite',
          }}
        />
      </div>
    );
  }

  // SONGKRAN: Playful leaping baby elephant with bouncy stride + trunk spray
  return (
    <div className="relative w-20 sm:w-24 aspect-[1.6/1] select-none">
      <img
        src={src}
        alt=""
        decoding="async"
        className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
        style={{
          clipPath: 'inset(0 40% 0 0)',
          transformOrigin: '40% 60%',
          animation: 'lw-reindeer-stride 0.65s ease-in-out infinite',
        }}
      />
      <img
        src={src}
        alt=""
        decoding="async"
        className="lw-seasonal-submotion absolute inset-0 w-full h-full object-contain drop-shadow-xs"
        style={{
          clipPath: 'inset(0 0 0 56%)',
          transformOrigin: '62% 50%',
          animation: 'lw-dragon-swim 0.65s ease-in-out -0.15s infinite',
        }}
      />
    </div>
  );
}

/**
 * SeasonalCameos — Renders:
 * 1) Rare random single-sweep continuous sky flyby with GPU puppet body animation
 * 2) Random tiny studio characters glued to 1-2 visible primary buttons per page (0ms scroll lag)
 */
export default function SeasonalCameos({ theme, showFlyby = true, showPerch = true }) {
  const location = useLocation();
  const [flyby, setFlyby] = useState(null);
  const [perches, setPerches] = useState([]);
  const targetsRef = useRef([]);
  const perchLayerRef = useRef(null);

  const isSupported = SUPPORTED_THEMES.has(theme);
  const asset = THEME_ASSETS[theme];

  // 1. Rare Random Flyby Scheduler (first after 5-8s, then every 28-44s)
  useEffect(() => {
    if (!showFlyby || !isSupported || !asset?.flyby) {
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
        const durationSec = asset.durationSec;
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
  }, [theme, showFlyby, isSupported, asset]);

  // 2. Random Button Perch Picker (document-relative absolute space = 0ms scroll lag)
  useEffect(() => {
    if (!showPerch || !isSupported) {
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
  }, [theme, showPerch, isSupported, location.pathname]);

  if (!isSupported || !asset) return null;

  return (
    <>
      {/* 1. Rare Single-Sweep Sky Flyby Cameo (viewport-fixed) */}
      {asset.flyby && (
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
              <div
                className="lw-seasonal-submotion relative"
                style={{ animation: 'lw-soar-y 2.8s ease-in-out infinite' }}
              >
                <AnimatedFlybyPuppet theme={theme} src={asset.flyby} />

                <div
                  className="lw-seasonal-gift absolute left-4 top-6"
                  style={{ animation: 'lw-gift-drop 3.2s ease-in-out 2.0s forwards', opacity: 0 }}
                >
                  <FallingDropSvg theme={theme} color="#B62B1C" />
                </div>
                <div
                  className="lw-seasonal-gift absolute left-3 top-6"
                  style={{ animation: 'lw-gift-drop 3.4s ease-in-out 5.2s forwards', opacity: 0 }}
                >
                  <FallingDropSvg theme={theme} color="#236449" />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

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
                src={asset.perch}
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
