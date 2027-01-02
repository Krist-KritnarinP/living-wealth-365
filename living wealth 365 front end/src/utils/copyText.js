/**
 * Clipboard copy helper with execCommand fallback for restricted WebViews
 * (LINE/Facebook In-App Browsers or non-clipboard contexts).
 * Returns Promise<boolean> indicating whether copy actually succeeded.
 */

function legacyCopy(text) {
  if (typeof document === 'undefined' || !document.body) return false;
  const previousFocus = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  // 16px font-size prevents iOS Safari auto-zoom during temporary selection
  field.style.cssText =
    'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none;font-size:16px;';
  document.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus({ preventScroll: true });
    }
  }
}

export async function copyText(text) {
  if (text === null || text === undefined) return false;
  const value = String(text);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  return legacyCopy(value);
}
