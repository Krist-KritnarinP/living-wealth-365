/**
 * 🖼️ Image Compressor Utility (Client-side HTML5 Canvas)
 * Automatically resizes and compresses heavy photos (JPEG, PNG, WebP)
 * to optimal web resolution (max 1920px) and quality (~0.82) before upload.
 * Safely falls back to JPEG on Safari/WebKit when canvas WebP encoding returns PNG.
 */

export function computeTargetDimensions(width, height, maxWidth = 1920, maxHeight = 1920) {
  let targetW = width;
  let targetH = height;
  if (targetW > targetH) {
    if (targetW > maxWidth) {
      targetH = Math.round((targetH * maxWidth) / targetW);
      targetW = maxWidth;
    }
  } else if (targetH > maxHeight) {
    targetW = Math.round((targetW * maxHeight) / targetH);
    targetH = maxHeight;
  }
  return { width: targetW, height: targetH };
}

export function getExtensionForMime(mime) {
  if (mime === 'image/webp') return '.webp';
  if (mime === 'image/png') return '.png';
  return '.jpg';
}

export function shouldSkipCompression(file) {
  if (!file) return true;
  const type = String(file.type || '').toLowerCase();
  if (type === 'application/pdf' || type.includes('svg') || type.includes('gif')) {
    return true;
  }
  // Small files (< 150 KB) keep original clarity as-is
  return Number(file.size || 0) < 150 * 1024;
}

/**
 * Encode canvas with genuine MIME verification.
 * If requesting WebP but browser silently returns PNG (Safari/WebKit), re-encode as JPEG on white background.
 */
export async function encodeCanvasWithFallback({
  drawImageOnCanvas,
  toBlobAsync,
  outputType = 'image/webp',
  quality = 0.82,
}) {
  drawImageOnCanvas({ fillWhite: outputType === 'image/jpeg' });
  let blob = await toBlobAsync(outputType, quality);

  // Safari/WebKit silently falls back to huge lossless image/png when asked for image/webp
  if (outputType === 'image/webp' && (!blob || blob.type !== 'image/webp')) {
    drawImageOnCanvas({ fillWhite: true });
    const jpegBlob = await toBlobAsync('image/jpeg', quality);
    if (jpegBlob && (!blob || jpegBlob.size < blob.size)) {
      blob = jpegBlob;
    }
  }

  return blob;
}

function passthroughResult(file) {
  return {
    file,
    originalSize: file?.size || 0,
    compressedSize: file?.size || 0,
    ratio: 0,
    isCompressed: false,
  };
}

export async function compressImage(
  file,
  {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 0.82,
    outputType = 'image/webp',
  } = {}
) {
  if (shouldSkipCompression(file)) {
    return passthroughResult(file);
  }

  if (typeof window === 'undefined' || !window.document || !window.document.createElement) {
    return passthroughResult(file);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();

      img.onload = async () => {
        const { width, height } = computeTargetDimensions(img.width, img.height, maxWidth, maxHeight);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(passthroughResult(file));
          return;
        }

        const drawImageOnCanvas = ({ fillWhite = false } = {}) => {
          ctx.clearRect(0, 0, width, height);
          if (fillWhite) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
        };

        const toBlobAsync = (mime, q) =>
          new Promise((resBlob) => canvas.toBlob((b) => resBlob(b), mime, q));

        const requestedMime = outputType || (file.type === 'image/png' ? 'image/png' : 'image/jpeg');

        try {
          const blob = await encodeCanvasWithFallback({
            drawImageOnCanvas,
            toBlobAsync,
            outputType: requestedMime,
            quality,
          });

          if (!blob || blob.size >= file.size) {
            resolve(passthroughResult(file));
            return;
          }

          const actualMime = blob.type || requestedMime;
          const ext = getExtensionForMime(actualMime);
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          const compressedFilename = `${baseName}${ext}`;

          const compressedFile = new File([blob], compressedFilename, {
            type: actualMime,
            lastModified: Date.now(),
          });

          const savedBytes = file.size - blob.size;
          const ratio = Math.round((savedBytes / file.size) * 100);

          resolve({
            file: compressedFile,
            originalSize: file.size,
            compressedSize: blob.size,
            ratio,
            isCompressed: true,
          });
        } catch {
          resolve(passthroughResult(file));
        }
      };

      img.onerror = () => resolve(passthroughResult(file));
      img.src = readerEvent.target.result;
    };

    reader.onerror = () => resolve(passthroughResult(file));
    reader.readAsDataURL(file);
  });
}
