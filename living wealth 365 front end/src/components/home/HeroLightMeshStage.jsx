import { useEffect, useRef } from 'react';

/**
 * HeroLightMeshStage — Option B: Interactive Refractive Light Mesh + Glass Depth.
 * Lightweight HTML5 2D canvas (zero Three.js overhead) rendering:
 * 1) Slow breathing sunlit optical bokeh fields in Living Wealth 365 CI colors
 * 2) Ultra-fine refractive light mesh lines that gently bend & glow near the cursor
 * 3) Performance-first guards: DPR capped at 1.5, pauses offscreen & when tab hidden,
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
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let isDocVisible = !document.hidden;

    // Smooth pointer state (interpolated with critically-damped lerp)
    const pointer = {
      tx: 0.72,
      ty: 0.28,
      x: 0.72,
      y: 0.28,
      active: false,
      strength: 0,
    };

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

      // Smooth pointer interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.07;

      const dark = getThemeIsDark();
      const px = pointer.x * width;
      const py = pointer.y * height;

      // 1. Living Sunlit Bokeh Light Fields (Brand CI: Gold #FFB53B, Deep Blue #023E8D, Sky, Emerald)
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

      // 2. Pointer Refractive Specular Ripple Glow (Desktop fine pointer)
      if (!isCoarsePointer && pointer.strength > 0.01) {
        const glowR = Math.min(width, height) * 0.46;
        const pGrad = ctx.createRadialGradient(px, py, 0, px, py, glowR);
        pGrad.addColorStop(
          0,
          dark
            ? `rgba(255, 255, 255, ${(0.14 * pointer.strength).toFixed(3)})`
            : `rgba(255, 255, 255, ${(0.55 * pointer.strength).toFixed(3)})`
        );
        pGrad.addColorStop(
          0.45,
          `rgba(255, 181, 59, ${(0.12 * pointer.strength).toFixed(3)})`
        );
        pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Refractive Silk Light Mesh Lines (gently bend around pointer like light through glass)
      const rowCount = width < 640 ? 5 : 7;
      const stepX = width < 640 ? 36 : 28;
      const waveAmp = width < 640 ? 10 : 16;

      ctx.lineWidth = 1;
      for (let r = 0; r < rowCount; r += 1) {
        const ratio = (r + 1) / (rowCount + 1);
        const baseY = height * ratio;

        ctx.beginPath();
        for (let x = 0; x <= width + stepX; x += stepX) {
          const wave =
            Math.sin(x * 0.0042 + t * 0.00055 + r * 0.9) * waveAmp +
            Math.cos(x * 0.0021 - t * 0.00038 + r * 1.4) * (waveAmp * 0.55);

          let refract = 0;
          if (!isCoarsePointer && pointer.strength > 0.01) {
            const dx = x - px;
            const dy = baseY + wave - py;
            const distSq = dx * dx + dy * dy;
            const radiusSq = 240 * 240;
            if (distSq < radiusSq) {
              const factor = 1 - distSq / radiusSq;
              refract = Math.sin(factor * Math.PI) * 26 * pointer.strength * (dy >= 0 ? 1 : -1);
            }
          }

          const y = baseY + wave + refract;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const lineAlpha = dark ? 0.11 + (r % 2) * 0.04 : 0.12 + (r % 2) * 0.05;
        ctx.strokeStyle =
          r % 2 === 0
            ? dark
              ? `rgba(138, 184, 255, ${lineAlpha})`
              : `rgba(2, 62, 141, ${lineAlpha})`
            : `rgba(255, 181, 59, ${lineAlpha + 0.06})`;
        ctx.stroke();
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

    const handlePointerMove = (e) => {
      if (isCoarsePointer || e.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.tx = 0.72;
      pointer.ty = 0.28;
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

    stage.addEventListener('pointermove', handlePointerMove, { passive: true });
    stage.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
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
