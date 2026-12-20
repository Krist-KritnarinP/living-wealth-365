import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTargetDimensions,
  getExtensionForMime,
  shouldSkipCompression,
  encodeCanvasWithFallback,
  compressImage,
} from '../src/utils/imageCompressor.js';

test('computeTargetDimensions scales landscape and portrait down while preserving aspect ratio', () => {
  assert.deepEqual(computeTargetDimensions(4000, 3000, 1920, 1920), { width: 1920, height: 1440 });
  assert.deepEqual(computeTargetDimensions(2742, 3840, 1920, 1920), { width: 1371, height: 1920 });
  assert.deepEqual(computeTargetDimensions(1200, 800, 1920, 1920), { width: 1200, height: 800 });
});

test('getExtensionForMime maps actual MIME type accurately without faking .webp on PNG', () => {
  assert.equal(getExtensionForMime('image/webp'), '.webp');
  assert.equal(getExtensionForMime('image/jpeg'), '.jpg');
  assert.equal(getExtensionForMime('image/png'), '.png');
});

test('shouldSkipCompression skips PDF, SVG, GIF, and files smaller than 150 KB', () => {
  assert.equal(shouldSkipCompression({ type: 'application/pdf', size: 500_000 }), true);
  assert.equal(shouldSkipCompression({ type: 'image/svg+xml', size: 500_000 }), true);
  assert.equal(shouldSkipCompression({ type: 'image/gif', size: 500_000 }), true);
  assert.equal(shouldSkipCompression({ type: 'image/jpeg', size: 120_000 }), true);
  assert.equal(shouldSkipCompression({ type: 'image/jpeg', size: 500_000 }), false);
});

test('encodeCanvasWithFallback keeps genuine WebP when browser supports WebP encoding', async () => {
  const drawCalls = [];
  const blobCalls = [];

  const result = await encodeCanvasWithFallback({
    drawImageOnCanvas: (opts) => drawCalls.push(opts),
    toBlobAsync: async (mime, q) => {
      blobCalls.push({ mime, q });
      return { type: 'image/webp', size: 115_000 };
    },
    outputType: 'image/webp',
    quality: 0.82,
  });

  assert.equal(result.type, 'image/webp');
  assert.equal(result.size, 115_000);
  assert.deepEqual(drawCalls, [{ fillWhite: false }]);
  assert.equal(blobCalls.length, 1);
});

test('encodeCanvasWithFallback detects Safari PNG fallback and re-encodes as JPEG with white background', async () => {
  const drawCalls = [];
  const blobCalls = [];

  const result = await encodeCanvasWithFallback({
    drawImageOnCanvas: (opts) => drawCalls.push(opts),
    toBlobAsync: async (mime, q) => {
      blobCalls.push({ mime, q });
      if (mime === 'image/webp') {
        // Simulate Safari silently falling back to a 3.8 MB lossless PNG
        return { type: 'image/png', size: 3_796_581 };
      }
      if (mime === 'image/jpeg') {
        return { type: 'image/jpeg', size: 172_000 };
      }
      return null;
    },
    outputType: 'image/webp',
    quality: 0.82,
  });

  assert.equal(result.type, 'image/jpeg');
  assert.equal(result.size, 172_000);
  assert.deepEqual(drawCalls, [{ fillWhite: false }, { fillWhite: true }]);
  assert.deepEqual(blobCalls, [
    { mime: 'image/webp', q: 0.82 },
    { mime: 'image/jpeg', q: 0.82 },
  ]);
});

test('compressImage safely passes through non-browser or skipped files without throwing', async () => {
  const smallImg = { name: 'icon.png', type: 'image/png', size: 42_000 };
  const res = await compressImage(smallImg);
  assert.equal(res.isCompressed, false);
  assert.equal(res.file, smallImg);
});
