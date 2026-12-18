import { useEffect, useRef } from 'react';

/**
 * HeroLightMeshStage — Ambient sunlit optical bokeh stage for the Home Hero.
 * Lightweight HTML5 2D canvas (zero Three.js overhead) rendering:
 * 1) Slow breathing sunlit optical bokeh fields in Living Wealth 365 CI colors
 * 2) Performance-first guards: DPR capped at 1.5, pauses offscreen & when tab hidden,
 *    and renders a single crisp static frame when prefers-reduced-motion is enabled.
 */
export default function HeroLightMeshStage({ children, className = '' }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let isDocVisible = !document.hidden;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getThemeIsDark = () =>
      document.documentElement.getAttribute('data-theme') === 'zen-dark';

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, width, height);

      const dark = getThemeIsDark();

      // Living Sunlit Bokeh Light Fields (Brand CI: Gold #FFB53B, Deep Blue #023E8D, Sky)
      const orbs = [
        {
          cx: width * (0.82 + Math.sin(t * 0.00035) * 0.06),
          cy: height * (0.20 + Math.cos(t * 0.00028) * 0.08),
          r: Math.max(width, height) * 0.42,
          color: dark ? 'rgba(255, 181, 59, 0.20)' : 'rgba(255, 181, 59, 0.26)',
        },
        {
          cx: width * (0.14 + Math.cos(t * 0.0003) * 0.06),
          cy: height * (0.28 + Math.sin(t * 0.00034) * 0.09),
          r: Math.max(width, height) * 0.44,
          color: dark ? 'rgba(138, 184, 255, 0.20)' : 'rgba(2, 62, 141, 0.14)',
        },
        {
          cx: width * (0.56 + Math.sin(t * 0.00025 + 1.4) * 0.08),
          cy: height * (0.78 + Math.cos(t * 0.00032) * 0.07),
          r: Math.max(width, height) * 0.36,
          color: dark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(56, 189, 248, 0.18)',
        },
      ];

      for (let i = 0; i < orbs.length; i += 1) {
        const o = orbs[i];
        const grad = ctx.createRadialGradient(o.cx, o.cy, 0, o.cx, o.cy, o.r);
        grad.addColorStop(0, o.color);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const tick = (now) => {
      if (!isVisible || !isDocVisible) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible && isDocVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleVisibility = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible) startLoop();
    };

    resize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawFrame(0);
    });
    resizeObserver.observe(stage);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(stage);

    const themeObserver = new MutationObserver(() => {
      if (reducedMotion) drawFrame(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div ref={stageRef} className={`relative w-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
