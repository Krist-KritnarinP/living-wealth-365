/**
 * Short-TTL in-memory user cache for auth middleware to cut repeated Supabase lookups.
 * Explicitly invalidated on suspend, profile/consent update, and PDPA account deletion.
 * shortcut: in-process Map cache for single-instance Render server; move to Redis if horizontally scaled.
 */

const USER_CACHE_TTL_MS = 30 * 1000;
const MAX_ENTRIES = 500;

const cache = new Map();

export function getCachedUser(userId) {
  if (!userId) return null;
  const entry = cache.get(userId);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt >= USER_CACHE_TTL_MS) {
    cache.delete(userId);
    return null;
  }
  return entry.user;
}

export function setCachedUser(userId, user) {
  if (!userId || !user) return;
  if (cache.size >= MAX_ENTRIES && !cache.has(userId)) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(userId, { user, cachedAt: Date.now() });
}

export function invalidateUserCache(userId) {
  if (!userId) return;
  cache.delete(userId);
}

export function clearUserCache() {
  cache.clear();
}
