import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHomeChapters, resolveScrollRailState } from '../src/utils/homeChapters.js';

test('buildHomeChapters includes all 5 chapters when all features are enabled', () => {
  const chapters = buildHomeChapters();
  assert.equal(chapters.length, 5);
  assert.deepEqual(
    chapters.map((c) => c.id),
    ['home-hero', 'home-workshops', 'home-journal', 'home-offerings', 'talk-form']
  );
  assert.deepEqual(
    chapters.map((c) => c.num),
    ['01', '02', '03', '04', '05']
  );
});

test('buildHomeChapters omits disabled sections for non-admin users and renumbers cleanly', () => {
  const chapters = buildHomeChapters({
    isAdmin: false,
    workshopsEnabled: false,
    journalEnabled: false,
    toolsEnabled: true,
    wealthEnabled: false,
    nonLifeEnabled: false,
    earthEnergyEnabled: false,
  });
  assert.deepEqual(
    chapters.map((c) => ({ id: c.id, num: c.num })),
    [
      { id: 'home-hero', num: '01' },
      { id: 'home-offerings', num: '02' },
      { id: 'talk-form', num: '03' },
    ]
  );
});

test('buildHomeChapters keeps all chapters visible for Admin even when features are hidden', () => {
  const chapters = buildHomeChapters({
    isAdmin: true,
    workshopsEnabled: false,
    journalEnabled: false,
    toolsEnabled: false,
    wealthEnabled: false,
    nonLifeEnabled: false,
    earthEnergyEnabled: false,
  });
  assert.equal(chapters.length, 5);
});

test('resolveScrollRailState clamps activeIndex, progress, and computes nextChapter', () => {
  const chapters = buildHomeChapters();

  const start = resolveScrollRailState(chapters, { scrollY: -50, maxScroll: 1000, activeIndex: -1 });
  assert.equal(start.activeIndex, 0);
  assert.equal(start.progress, 0);
  assert.equal(start.nextChapter?.id, 'home-workshops');

  const end = resolveScrollRailState(chapters, { scrollY: 1500, maxScroll: 1000, activeIndex: 99 });
  assert.equal(end.activeIndex, 4);
  assert.equal(end.progress, 1);
  assert.equal(end.nextChapter, null);
});
