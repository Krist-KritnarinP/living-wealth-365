export const DRAFT_PREFIX = 'lw365_cms_draft_';
export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Strip large inline data: URIs so localStorage stays lightweight (< 5 KB/form).
 */
export function sanitizeDraftData(data) {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeDraftData(item));
  }
  const clean = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v === 'string' && v.startsWith('data:') && v.length > 2048) {
      clean[k] = '';
    } else if (v && typeof v === 'object') {
      clean[k] = sanitizeDraftData(v);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    return null;
  }
  return null;
}

export function saveDraftToStorage(key, data, customStorage, now = Date.now()) {
  const storage = getStorage(customStorage);
  if (!storage || !key) return null;
  const fullKey = `${DRAFT_PREFIX}${key}`;
  const payload = {
    savedAt: now,
    data: sanitizeDraftData(data),
  };
  try {
    storage.setItem(fullKey, JSON.stringify(payload));
    return payload.savedAt;
  } catch {
    return null;
  }
}

export function loadDraftFromStorage(key, customStorage, now = Date.now()) {
  const storage = getStorage(customStorage);
  if (!storage || !key) return null;
  const fullKey = `${DRAFT_PREFIX}${key}`;
  try {
    const raw = storage.getItem(fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.savedAt !== 'number' || !parsed.data) {
      storage.removeItem(fullKey);
      return null;
    }
    if (now - parsed.savedAt > DRAFT_TTL_MS) {
      storage.removeItem(fullKey);
      return null;
    }
    return parsed;
  } catch {
    try {
      storage.removeItem(fullKey);
    } catch {
      // ignore storage errors in restricted WebViews
    }
    return null;
  }
}

export function clearDraftFromStorage(key, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage || !key) return;
  try {
    storage.removeItem(`${DRAFT_PREFIX}${key}`);
  } catch {
    // ignore storage errors
  }
}

export function pruneExpiredDrafts(customStorage, now = Date.now()) {
  const storage = getStorage(customStorage);
  if (!storage) return 0;
  let removed = 0;
  try {
    const keys = [];
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (k && k.startsWith(DRAFT_PREFIX)) keys.push(k);
    }
    for (const fullKey of keys) {
      try {
        const parsed = JSON.parse(storage.getItem(fullKey) || 'null');
        if (!parsed || typeof parsed.savedAt !== 'number' || now - parsed.savedAt > DRAFT_TTL_MS) {
          storage.removeItem(fullKey);
          removed += 1;
        }
      } catch {
        storage.removeItem(fullKey);
        removed += 1;
      }
    }
  } catch {
    // ignore
  }
  return removed;
}

/**
 * Extract human-readable error message from Axios/API errors.
 */
export function extractApiError(err, fallback = 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง') {
  return (
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
}
