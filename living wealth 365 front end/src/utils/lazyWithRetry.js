import { lazy } from 'react';

const RELOAD_KEY = 'lw365_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15000;

export function isChunkLoadError(error) {
  const message = String(error?.message || error || '');
  return (
    error?.name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Failed to load module script/i.test(message) ||
    /Loading chunk [\d]+ failed/i.test(message) ||
    /error loading dynamically imported module/i.test(message)
  );
}

/**
 * Safely reloads the page at most once within a short cooldown window
 * so users on an older Vercel deployment automatically pull the new index.html
 * without ever entering an infinite reload loop.
 */
export function reloadOnceForChunkError() {
  if (typeof window === 'undefined') return false;
  try {
    const lastReload = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0);
    const now = Date.now();
    if (now - lastReload < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

/**
 * Drop-in replacement for React.lazy() that recovers automatically
 * when a new deployment invalidates old hashed JS chunk filenames.
 */
export function lazyWithRetry(importer) {
  return lazy(() =>
    importer().catch((error) => {
      if (isChunkLoadError(error) && reloadOnceForChunkError()) {
        // Keep Suspense pending while the browser reloads cleanly
        return new Promise(() => {});
      }
      throw error;
    })
  );
}
