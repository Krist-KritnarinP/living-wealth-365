/**
 * Shared validation & URL/slug helpers used across backend CMS routes.
 */

export function isValidMediaUrl(url) {
  if (!url) return true;
  return typeof url === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(url.trim());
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
