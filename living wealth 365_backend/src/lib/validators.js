/**
 * Shared validation & URL/slug helpers used across backend CMS routes.
 */

export function isValidMediaUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  // Reject control chars, whitespace, quotes, and backslashes (prevents /\evil.com bypass)
  if (/[\u0000-\u001F\u007F\s"'\\]/.test(trimmed)) return false;
  if (trimmed.startsWith('/')) {
    return /^\/(?![/\\])/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function toSlug(text, fallbackPrefix = 'item') {
  const cleaned = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9ก-๙]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeMediaUrlList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((url) => url && isValidMediaUrl(url));
}
