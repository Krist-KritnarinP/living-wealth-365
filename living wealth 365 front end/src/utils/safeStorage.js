/**
 * Safe Web Storage helpers that never throw in restricted WebViews
 * (Facebook/LINE In-App Browsers, iOS Safari Private Mode, or sandboxed iframes).
 */

function getStorage(kind = 'local') {
  try {
    if (typeof window === 'undefined') return null;
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function readRawStorage(key, fallback = null, kind = 'local') {
  try {
    const storage = getStorage(kind);
    if (!storage) return fallback;
    const val = storage.getItem(key);
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
}

export function writeRawStorage(key, value, kind = 'local') {
  try {
    const storage = getStorage(kind);
    if (!storage) return false;
    storage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key, kind = 'local') {
  try {
    const storage = getStorage(kind);
    if (!storage) return false;
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readJsonStorage(key, fallback = null, kind = 'local') {
  try {
    const raw = readRawStorage(key, null, kind);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value, kind = 'local') {
  try {
    return writeRawStorage(key, JSON.stringify(value), kind);
  } catch {
    return false;
  }
}
