import { useEffect, useRef, useState } from 'react';
import { Snowflake, Sparkles, Droplets, Pause, Play } from 'lucide-react';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import SeasonalCameos from './SeasonalCameos';

const MUTE_KEY = 'lw365_seasonal_muted';
const SUPPORTED_THEMES = new Set(['CHRISTMAS', 'CHINESE_NEW_YEAR', 'HALLOWEEN', 'SONGKRAN']);

/**
 * SeasonalOverlay — Lightweight 60fps HTML5 2D Canvas overlay for public pages.
 * - CHRISTMAS: Gentle falling snowflakes
 * - CHINESE_NEW_YEAR: Drifting gold & crimson prosperity petals
 * - HALLOWEEN: Warm autumn amber/gold leaves & gentle twilight sparks
 * - SONGKRAN: Refreshing sky-blue water droplets & jasmine petals
 * Respects prefers-reduced-motion, pauses when tab is hidden, caps DPR at 1.5,
 * and offers a calm bottom-left toggle for visitors who prefer a still screen.
 */
export default function SeasonalOverlay() {
  const { content } = useSiteCustomizer();
  const seasonalTheme = content?.seasonal?.theme || 'NONE';
  const showParticles = content?.seasonal?.showParticles !== false;
  const showAccents = content?.seasonal?.showAccents !== false;

  const [muted, setMuted] = useState(() => {
    try {
      return sessionStorage.getItem(MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const canvasRef = useRef(null);

  const isThemeOn = SUPPORTED_THEMES.has(seasonalTheme);
  const isActive = isThemeOn && showParticles && !prefersReducedMotion;

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(MUTE_KEY, next ? 'true' : 'false');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isActive || muted) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId = null;
    let isDocVisible = !document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = width < 640 ? 22 : 34;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: seasonalTheme === 'CHRISTMAS' ? 2.2 + Math.random() * 3.4 : 3 + Math.random() * 4.2,
      vy: seasonalTheme === 'SONGKRAN' ? 0.7 + Math.random() * 1.1 : 0.45 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.012 + Math.random() * 0.015,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.025,
      variant: Math.random(),
      alpha: 0.45 + Math.random() * 0.45,
    }));

    const draw = () => {
      if (!isDocVisible) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'zen-dark';

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.phaseSpeed;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.45;
        p.rot += p.rotSpeed;

        if (p.y > height + 16) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -12;
        if (p.x < -16) p.x = width + 12;

        if (seasonalTheme === 'CHRISTMAS') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`
            : `rgba(255, 255, 255, ${Math.min(0.95, p.alpha + 0.15).toFixed(2)})`;
          ctx.fill();
          if (!isDark) {
            ctx.lineWidth = 0.7;
            ctx.strokeStyle = `rgba(2, 62, 141, ${(p.alpha * 0.24).toFixed(2)})`;
            ctx.stroke();
          }
        } else if (seasonalTheme === 'CHINESE_NEW_YEAR') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.15, p.r * 0.62, 0, 0, Math.PI * 2);
          ctx.fillStyle =
            p.variant > 0.38
              ? `rgba(255, 181, 59, ${(p.alpha * 0.85).toFixed(2)})`
              : `rgba(182, 43, 28, ${(p.alpha * 0.72).toFixed(2)})`;
          ctx.fill();
          ctx.restore();
        } else if (seasonalTheme === 'HALLOWEEN') {
          // Warm autumn leaves (amber/pumpkin) & golden twilight sparks
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fillStyle =
            p.variant > 0.5
              ? `rgba(234, 88, 12, ${(p.alpha * 0.72).toFixed(2)})`
              : p.variant > 0.2
              ? `rgba(255, 181, 59, ${(p.alpha * 0.82).toFixed(2)})`
              : `rgba(109, 40, 217, ${(p.alpha * 0.52).toFixed(2)})`;
          ctx.fill();
          ctx.restore();
        } else {
          // SONGKRAN: Refreshing sky-blue water droplets & jasmine petals
          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.variant > 0.45) {
            // Teardrop water droplet
            ctx.beginPath();
            ctx.moveTo(0, -p.r * 1.25);
            ctx.quadraticCurveTo(p.r * 0.9, 0, 0, p.r * 0.95);
            ctx.quadraticCurveTo(-p.r * 0.9, 0, 0, -p.r * 1.25);
            ctx.fillStyle = `rgba(56, 189, 248, ${(p.alpha * 0.68).toFixed(2)})`;
            ctx.fill();
          } else {
            // Jasmine petal
            ctx.rotate(p.rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r * 1.15, p.r * 0.65, 0, 0, Math.PI * 2);
            ctx.fillStyle = isDark
              ? `rgba(255, 255, 255, ${(p.alpha * 0.85).toFixed(2)})`
              : `rgba(255, 255, 255, ${(p.alpha * 0.92).toFixed(2)})`;
            ctx.fill();
            ctx.lineWidth = 0.6;
            ctx.strokeStyle = `rgba(255, 181, 59, ${(p.alpha * 0.45).toFixed(2)})`;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isActive, muted, seasonalTheme]);

  if (!isThemeOn) return null;

  const pauseLabel = {
    CHRISTMAS: muted ? 'เปิดหิมะ' : 'พักหิมะ',
    CHINESE_NEW_YEAR: muted ? 'เปิดประกายทอง' : 'พักเอฟเฟกต์',
    HALLOWEEN: muted ? 'เปิดใบไม้ร่วง' : 'พักเอฟเฟกต์',
    SONGKRAN: muted ? 'เปิดสายน้ำ' : 'พักเอฟเฟกต์',
  }[seasonalTheme];

  return (
    <>
      {isActive && !muted && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 w-full h-full z-30 print:hidden"
        />
      )}

      {/* Rare random sky flyby & random tiny button perches */}
      <SeasonalCameos
        theme={seasonalTheme}
        showFlyby={isActive && !muted}
        showPerch={showAccents}
      />

      {/* Quiet visitor toggle in bottom-left to pause/resume seasonal motion */}
      {isActive && (
        <button
          type="button"
          onClick={handleToggleMute}
          className="fixed bottom-4 left-4 z-40 lw-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-primary cursor-pointer print:hidden"
          title={muted ? 'เปิดเอฟเฟกต์เทศกาล' : 'พักเอฟเฟกต์เทศกาล'}
          aria-label={muted ? 'เปิดเอฟเฟกต์เทศกาล' : 'พักเอฟเฟกต์เทศกาล'}
        >
          {seasonalTheme === 'CHRISTMAS' ? (
            <Snowflake className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
          ) : seasonalTheme === 'SONGKRAN' ? (
            <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{pauseLabel}</span>
          {muted ? (
            <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
          ) : (
            <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
        </button>
      )}
    </>
  );
}
