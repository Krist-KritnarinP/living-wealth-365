/**
 * Pure 2D Canvas Fireworks & Champagne Stardust Engine for New Year 2027 (Year of the Goat).
 * Lightweight, 60fps-friendly, adapts palette for Light (Cloud Dancer) and Dark (Zen Dark) modes.
 */

const LIGHT_PALETTES = [
  ['#D97706', '#F59E0B', '#B45309'], // Warm Champagne Gold
  ['#B62B1C', '#E11D48', '#F59E0B'], // Crimson & Gold
  ['#023E8D', '#2563EB', '#F59E0B'], // Royal Navy & Gold
  ['#0F766E', '#14B8A6', '#F59E0B'], // Jade Emerald & Gold
];

const DARK_PALETTES = [
  ['#FFD166', '#FFB53B', '#FFFBEB'], // Luminous Champagne Gold
  ['#FB7185', '#F43F5E', '#FDE68A'], // Coral Rose & Gold
  ['#7DD3FC', '#38BDF8', '#FFD166'], // Sky Glow & Gold
  ['#6EE7B7', '#34D399', '#FEF08A'], // Mint Spark & Gold
];

const MAX_SPARKS = 140;

function pickSkyX(width, rng) {
  // Prefer framing the left/right edges on wider viewports so center headlines stay calm
  if (width >= 900 && rng() < 0.72) {
    return rng() < 0.5
      ? width * (0.08 + rng() * 0.24)
      : width * (0.68 + rng() * 0.24);
  }
  return width * (0.12 + rng() * 0.76);
}

function createStardust(width, height, rng) {
  const count = width < 640 ? 12 : 20;
  return Array.from({ length: count }, () => ({
    x: rng() * width,
    y: rng() * height,
    r: 1.4 + rng() * 2.1,
    vy: -(0.15 + rng() * 0.3),
    vx: (rng() - 0.5) * 0.2,
    phase: rng() * Math.PI * 2,
    phaseSpeed: 0.025 + rng() * 0.03,
    alpha: 0.32 + rng() * 0.42,
  }));
}

export function createFireworksEngine({ width, height, rng = Math.random }) {
  let w = Math.max(1, width);
  let h = Math.max(1, height);
  const rockets = [];
  const sparks = [];
  let stardust = createStardust(w, h, rng);
  let nextLaunchTimer = 0.35;

  const maxConcurrentRockets = () => (w < 640 ? 2 : 3);

  const launchRocket = () => {
    const startX = pickSkyX(w, rng);
    const targetX = startX + (rng() - 0.5) * Math.min(w * 0.14, 90);
    const startY = h * (0.76 + rng() * 0.18);
    const targetY = h * (0.11 + rng() * 0.29);
    const travelSec = 0.72 + rng() * 0.36;

    rockets.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      vx: (targetX - startX) / travelSec,
      vy: (targetY - startY) / travelSec,
      targetY,
      paletteIdx: Math.floor(rng() * LIGHT_PALETTES.length),
      style: rng() < 0.55 ? 'chrysanthemum' : 'willow',
    });
  };

  const explodeRocket = (rocket) => {
    const available = MAX_SPARKS - sparks.length;
    if (available <= 6) return;

    const desired = rocket.style === 'willow' ? 28 : 24;
    const count = Math.min(desired, available);
    const isWillow = rocket.style === 'willow';
    const baseSpeed = w < 640 ? 68 : 92;

    for (let i = 0; i < count; i += 1) {
      const isInnerRing = isWillow && i % 2 === 1;
      const angle = (Math.PI * 2 * i) / count + (rng() - 0.5) * 0.16;
      const speed =
        (isInnerRing ? baseSpeed * 0.56 : baseSpeed) * (0.76 + rng() * 0.42);
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        prevX: rocket.x,
        prevY: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: isWillow ? 0.55 + rng() * 0.25 : 0.72 + rng() * 0.28,
        gravity: isWillow ? 52 : 34,
        drag: isWillow ? 0.962 : 0.954,
        size: isInnerRing ? 1.5 : 1.9 + rng() * 0.9,
        paletteIdx: rocket.paletteIdx,
        colorSlot: i % 3,
        twinklePhase: rng() * Math.PI * 2,
      });
    }
  };

  const resize = (nextW, nextH) => {
    w = Math.max(1, nextW);
    h = Math.max(1, nextH);
    stardust = createStardust(w, h, rng);
  };

  const step = (dtSec = 1 / 60) => {
    const dt = Math.min(Math.max(dtSec, 0.001), 0.05);
    const frameScale = dt * 60;

    // 1. Schedule calm firework launches
    nextLaunchTimer -= dt;
    if (nextLaunchTimer <= 0 && rockets.length < maxConcurrentRockets()) {
      launchRocket();
      nextLaunchTimer = (w < 640 ? 2.1 : 1.65) + rng() * 1.35;
    }

    // 2. Advance ascending rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.prevX = r.x;
      r.prevY = r.y;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.y <= r.targetY) {
        explodeRocket(r);
        rockets.splice(i, 1);
      }
    }

    // 3. Advance burst sparks with air drag & gentle gravity
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.prevX = s.x;
      s.prevY = s.y;
      const dragPow = Math.pow(s.drag, frameScale);
      s.vx *= dragPow;
      s.vy = s.vy * dragPow + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= s.decay * dt;
      s.twinklePhase += 0.22 * frameScale;
      if (s.life <= 0) {
        sparks.splice(i, 1);
      }
    }

    // 4. Advance ambient champagne gold stardust
    for (let i = 0; i < stardust.length; i += 1) {
      const d = stardust[i];
      d.phase += d.phaseSpeed * frameScale;
      d.y += d.vy * frameScale;
      d.x += (d.vx + Math.sin(d.phase) * 0.22) * frameScale;
      if (d.y < -12) {
        d.y = h + 12;
        d.x = rng() * w;
      }
      if (d.x > w + 12) d.x = -10;
      if (d.x < -12) d.x = w + 10;
    }
  };

  const draw = (ctx, isDark) => {
    const palettes = isDark ? DARK_PALETTES : LIGHT_PALETTES;

    // 1. Ambient 4-point gold stardust
    for (let i = 0; i < stardust.length; i += 1) {
      const d = stardust[i];
      const twinkle = 0.55 + 0.45 * Math.sin(d.phase * 1.8);
      const alpha = d.alpha * twinkle * (isDark ? 0.85 : 0.72);
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.fillStyle = isDark
        ? `rgba(255, 209, 102, ${alpha.toFixed(2)})`
        : `rgba(217, 119, 6, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      const outer = d.r * 1.6;
      const inner = d.r * 0.38;
      for (let k = 0; k < 8; k += 1) {
        const rad = k % 2 === 0 ? outer : inner;
        const ang = (k * Math.PI) / 4;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Ascending firework rockets (delicate tapered trail)
    ctx.lineCap = 'round';
    for (let i = 0; i < rockets.length; i += 1) {
      const r = rockets[i];
      const color = palettes[r.paletteIdx][0];
      const tailX = r.x - (r.x - r.prevX) * 3.2;
      const tailY = r.y - (r.y - r.prevY) * 3.2;
      ctx.save();
      ctx.globalAlpha = isDark ? 0.82 : 0.7;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();

      ctx.fillStyle = isDark ? '#FFFBEB' : color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Firework burst sparks with crisp tail streaks
    for (let i = 0; i < sparks.length; i += 1) {
      const s = sparks[i];
      const color = palettes[s.paletteIdx][s.colorSlot];
      const twinkle = s.life < 0.35 ? 0.65 + 0.35 * Math.sin(s.twinklePhase) : 1;
      const alpha = Math.max(0, Math.min(1, s.life * twinkle * (isDark ? 0.92 : 0.84)));
      const tailX = s.x - (s.x - s.prevX) * 3.4;
      const tailY = s.y - (s.y - s.prevY) * 3.4;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, s.size * 0.72);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  const getState = () => ({ rockets, sparks, stardust });

  return { resize, step, draw, getState };
}
