import { useEffect, useRef, useState } from 'react';
import { Snowflake, Sparkles, Droplets, Pause, Play } from 'lucide-react';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { createFireworksEngine } from '../../utils/fireworksCanvas';
import SeasonalCameos from './SeasonalCameos';
import NewYearWelcomeSplash from './NewYearWelcomeSplash';

const MUTE_KEY = 'lw365_seasonal_muted';
const SUPPORTED_THEMES = new Set(['CHRISTMAS', 'CHINESE_NEW_YEAR', 'HALLOWEEN', 'SONGKRAN', 'NEW_YEAR_2027']);

/**
 * SeasonalOverlay — Lightweight 60fps HTML5 2D Canvas overlay for public pages.
 * - CHRISTMAS: Gentle falling snowflakes
 * - CHINESE_NEW_YEAR: Drifting gold & crimson prosperity petals
 * - HALLOWEEN: Flapping mini bat flock & falling cute mini pumpkins
 * - SONGKRAN: Refreshing sky-blue water droplets & jasmine petals
 * Respects prefers-reduced-motion, pauses when tab is hidden or scrolling,
 * caps DPR at 1 on desktop (>=1024px) and 1.5 on smaller viewports,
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

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener?.(onChange);
    return () => mq.removeListener?.(onChange);
  }, []);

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
    // Cap desktop DPR at 1 to keep full-screen canvas repaint cheap on Chrome Retina displays
    const pickDpr = (w) => (w >= 1024 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    let dpr = pickDpr(width);
    let rafId = null;
    let isDocVisible = !document.hidden;
    let scrollingUntil = 0;

    const fireworks = seasonalTheme === 'NEW_YEAR_2027'
      ? createFireworksEngine({ width, height })
      : null;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = pickDpr(width);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fireworks?.resize(width, height);
    };

    const handleScroll = () => {
      // Yield GPU compositor to scrolling momentum for 120ms so Chrome scroll stays 60fps
      scrollingUntil = performance.now() + 120;
    };

    resize();

    const count = fireworks ? 0 : width < 640 ? 22 : 34;
    const particles = Array.from({ length: count }, () => {
      const variant = Math.random();
      const isHalloweenBat = seasonalTheme === 'HALLOWEEN' && variant < 0.48;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          seasonalTheme === 'CHRISTMAS'
            ? 2.2 + Math.random() * 3.4
            : seasonalTheme === 'HALLOWEEN'
            ? isHalloweenBat
              ? 4.8 + Math.random() * 3.4
              : 5.2 + Math.random() * 3.6
            : 3 + Math.random() * 4.2,
        vy:
          seasonalTheme === 'SONGKRAN'
            ? 0.7 + Math.random() * 1.1
            : isHalloweenBat
            ? 0.14 + Math.random() * 0.28
            : 0.45 + Math.random() * 0.85,
        vx: isHalloweenBat
          ? (Math.random() > 0.35 ? 1 : -1) * (0.75 + Math.random() * 0.95)
          : (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: isHalloweenBat
          ? 0.045 + Math.random() * 0.035
          : 0.012 + Math.random() * 0.015,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        variant,
        alpha: 0.48 + Math.random() * 0.42,
      };
    });

    let lastTime = performance.now();

    const draw = (now = performance.now()) => {
      if (!isDocVisible) {
        rafId = null;
        return;
      }

      if (now < scrollingUntil) {
        lastTime = now;
        rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.getAttribute('data-theme') === 'zen-dark';

      if (fireworks) {
        const dtSec = (now - lastTime) / 1000;
        lastTime = now;
        fireworks.step(dtSec);
        fireworks.draw(ctx, isDark);
        rafId = requestAnimationFrame(draw);
        return;
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.phaseSpeed;

        const isHalloweenBat = seasonalTheme === 'HALLOWEEN' && p.variant < 0.48;
        if (isHalloweenBat) {
          p.x += p.vx;
          p.y += p.vy + Math.sin(p.phase * 0.7) * 0.65;
        } else {
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.phase) * 0.45;
          p.rot += p.rotSpeed;
        }

        if (p.y > height + 20) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.y < -24) {
          p.y = height + 16;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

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
          ctx.save();
          ctx.translate(p.x, p.y);
          if (isHalloweenBat) {
            // Cute flapping mini bat silhouette gliding across screen
            const dir = p.vx >= 0 ? 1 : -1;
            const flap = Math.sin(p.phase * 4.2);
            const wingY = -p.r * 0.55 * flap;
            const tipY = -p.r * 0.95 * flap;
            ctx.scale(dir, 1);
            ctx.rotate(flap * 0.08);
            ctx.fillStyle = isDark
              ? `rgba(196, 181, 253, ${(p.alpha * 0.72).toFixed(2)})`
              : `rgba(46, 31, 68, ${(p.alpha * 0.68).toFixed(2)})`;

            // Wings (left & right scalloped bat wings)
            ctx.beginPath();
            ctx.moveTo(0, -p.r * 0.12);
            ctx.quadraticCurveTo(p.r * 0.65, wingY - p.r * 0.45, p.r * 1.45, tipY);
            ctx.quadraticCurveTo(p.r * 0.95, p.r * 0.25, p.r * 0.45, p.r * 0.22);
            ctx.lineTo(0, p.r * 0.32);
            ctx.lineTo(-p.r * 0.45, p.r * 0.22);
            ctx.quadraticCurveTo(-p.r * 0.95, p.r * 0.25, -p.r * 1.45, tipY);
            ctx.quadraticCurveTo(-p.r * 0.65, wingY - p.r * 0.45, 0, -p.r * 0.12);
            ctx.closePath();
            ctx.fill();

            // Tiny round head + pointed ears
            ctx.beginPath();
            ctx.arc(0, -p.r * 0.12, p.r * 0.34, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-p.r * 0.24, -p.r * 0.32);
            ctx.lineTo(-p.r * 0.14, -p.r * 0.68);
            ctx.lineTo(-p.r * 0.02, -p.r * 0.36);
            ctx.moveTo(p.r * 0.02, -p.r * 0.36);
            ctx.lineTo(p.r * 0.14, -p.r * 0.68);
            ctx.lineTo(p.r * 0.24, -p.r * 0.32);
            ctx.fill();
          } else {
            // Cute falling mini pumpkin with stem & warm smile
            const s = p.r;
            ctx.rotate(Math.sin(p.phase) * 0.28);

            // Tiny curved green stem
            ctx.strokeStyle = `rgba(34, 139, 68, ${(p.alpha * 0.9).toFixed(2)})`;
            ctx.lineWidth = Math.max(1.2, s * 0.22);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.68);
            ctx.quadraticCurveTo(s * 0.18, -s * 1.08, s * 0.36, -s * 1.0);
            ctx.stroke();

            // Plump pumpkin body (3 soft lobes)
            const bodyAlpha = (p.alpha * 0.88).toFixed(2);
            ctx.fillStyle = `rgba(234, 88, 12, ${bodyAlpha})`;
            ctx.beginPath();
            ctx.ellipse(-s * 0.42, 0, s * 0.52, s * 0.72, 0, 0, Math.PI * 2);
            ctx.ellipse(s * 0.42, 0, s * 0.52, s * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(249, 115, 22, ${bodyAlpha})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, s * 0.56, s * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cozy smiling face (warm glowing cream-gold)
            if (s >= 5.6) {
              ctx.fillStyle = `rgba(254, 240, 138, ${(p.alpha * 0.92).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(-s * 0.26, -s * 0.12, s * 0.12, 0, Math.PI * 2);
              ctx.arc(s * 0.26, -s * 0.12, s * 0.12, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = `rgba(254, 240, 138, ${(p.alpha * 0.92).toFixed(2)})`;
              ctx.lineWidth = Math.max(0.9, s * 0.13);
              ctx.beginPath();
              ctx.arc(0, s * 0.06, s * 0.3, 0.2 * Math.PI, 0.8 * Math.PI);
              ctx.stroke();
            }
          }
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
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isActive, muted, seasonalTheme]);

  if (!isThemeOn) return null;

  const pauseLabel = {
    CHRISTMAS: muted ? 'เปิดหิมะ' : 'พักหิมะ',
    CHINESE_NEW_YEAR: muted ? 'เปิดประกายทอง' : 'พักเอฟเฟกต์',
    HALLOWEEN: muted ? 'เปิดค้างคาว/ฟักทอง' : 'พักเอฟเฟกต์',
    SONGKRAN: muted ? 'เปิดสายน้ำ' : 'พักเอฟเฟกต์',
    NEW_YEAR_2027: muted ? 'เปิดพลุปีใหม่' : 'พักพลุ',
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

      {/* 2.0s Frameless Liquid-Glass Welcome Splash on Home ('/') for New Year 2027 */}
      {seasonalTheme === 'NEW_YEAR_2027' && (
        <NewYearWelcomeSplash theme={seasonalTheme} showAccents={showAccents} />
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
