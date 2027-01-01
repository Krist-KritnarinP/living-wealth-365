/**
 * In-memory page-load gate for the New Year 2027 Home welcome splash (Method 1).
 * - Shows once per browser page load / reload / new tab on Home ('/').
 * - Never re-triggers when navigating away and returning to '/' in the same SPA session.
 * - Pure read check (no side effects inside predicate); callers mark consumed explicitly.
 */

export const MAX_SCROLL_Y_FOR_SPLASH = 120;
let splashConsumed = false;

export function isNewYearSplashConsumed() {
  return splashConsumed;
}

export function shouldShowNewYearSplash({
  theme,
  showAccents = true,
  pathname = '/',
  scrollY = 0,
}) {
  if (splashConsumed) return false;
  if (theme !== 'NEW_YEAR_2027' || showAccents === false) return false;
  if (pathname !== '/') return false;
  if (scrollY >= MAX_SCROLL_Y_FOR_SPLASH) return false;
  return true;
}

export function markNewYearSplashConsumed() {
  splashConsumed = true;
}

export function resetNewYearSplashForTests() {
  splashConsumed = false;
}
