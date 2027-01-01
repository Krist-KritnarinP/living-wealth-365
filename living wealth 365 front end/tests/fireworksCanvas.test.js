import test from 'node:test';
import assert from 'node:assert/strict';
import { createFireworksEngine } from '../src/utils/fireworksCanvas.js';

function makeStubCtx() {
  const counts = { fill: 0, stroke: 0 };
  return {
    counts,
    save() {},
    restore() {},
    translate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    fill() {
      counts.fill += 1;
    },
    stroke() {
      counts.stroke += 1;
    },
    arc() {},
    lineCap: 'round',
    lineWidth: 1,
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
  };
}

test('createFireworksEngine launches rockets and bursts within spark cap', () => {
  let seed = 0.25;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const engine = createFireworksEngine({ width: 1280, height: 800, rng });
  assert.equal(engine.getState().stardust.length, 20);

  let peakSparks = 0;
  for (let i = 0; i < 120; i += 1) {
    engine.step(1 / 60);
    const count = engine.getState().sparks.length;
    if (count > peakSparks) peakSparks = count;
    assert.ok(count <= 140, `sparks ${count} exceeded cap 140`);
  }

  assert.ok(peakSparks >= 20, `expected firework burst >= 20 sparks, got ${peakSparks}`);
});

test('createFireworksEngine draws cleanly in light/dark modes and adapts to mobile resize', () => {
  const engine = createFireworksEngine({ width: 1280, height: 800, rng: () => 0.4 });
  for (let i = 0; i < 90; i += 1) engine.step(1 / 60);

  const lightCtx = makeStubCtx();
  const darkCtx = makeStubCtx();
  engine.draw(lightCtx, false);
  engine.draw(darkCtx, true);

  assert.ok(lightCtx.counts.fill > 0);
  assert.ok(darkCtx.counts.stroke > 0);

  engine.resize(390, 844);
  assert.equal(engine.getState().stardust.length, 12);
});
