/**
 * Safe Blob file download helper compatible with iOS Safari / WebKit
 * (appends anchor to DOM and defers object URL revocation).
 */
export function downloadBlob(blob, filename, revokeDelayMs = 10000) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), revokeDelayMs);
}
