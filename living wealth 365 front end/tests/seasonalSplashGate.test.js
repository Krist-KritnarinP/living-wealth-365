import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isNewYearSplashConsumed,
  shouldShowNewYearSplash,
  markNewYearSplashConsumed,
  resetNewYearSplashForTests,
} from '../src/utils/seasonalSplashGate.js';

test('Method 1 gate shows once on Home, skips SPA return, and shows again after reload', () => {
  resetNewYearSplashForTests();

  // First arrival on Home ('/') — pure predicate does not mutate consumed flag
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/', scrollY: 0 }),
    true
  );
  assert.equal(isNewYearSplashConsumed(), false);

  // Mark consumed when shown — navigating away and returning to '/' must NOT re-trigger
  markNewYearSplashConsumed();
  assert.equal(isNewYearSplashConsumed(), true);
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/', scrollY: 0 }),
    false
  );

  // Fresh page load / reload / new tab resets module state and shows again
  resetNewYearSplashForTests();
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/', scrollY: 0 }),
    true
  );
});

test('gate blocks non-Home routes, non-New-Year themes, disabled accents, and scrolled pages purely', () => {
  resetNewYearSplashForTests();

  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/wealth', scrollY: 0 }),
    false
  );
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/admin/customizer', scrollY: 0 }),
    false
  );
  assert.equal(
    shouldShowNewYearSplash({ theme: 'CHRISTMAS', showAccents: true, pathname: '/', scrollY: 0 }),
    false
  );
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: false, pathname: '/', scrollY: 0 }),
    false
  );
  assert.equal(
    shouldShowNewYearSplash({ theme: 'NEW_YEAR_2027', showAccents: true, pathname: '/', scrollY: 260 }),
    false
  );
  // Predicate remains pure until caller explicitly consumes
  assert.equal(isNewYearSplashConsumed(), false);
});
