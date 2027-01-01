import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { optimizePdfBuffer } from '../src/lib/pdfOptimizer.js';

test('pdfOptimizer compresses uncompressed multi-page PDF losslessly with object streams', async () => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < 12; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Living Wealth 365 Test Page ${i + 1}`, { x: 50, y: 780, size: 14 });
  }
  const rawBytes = await doc.save({ useObjectStreams: false });
  const rawBuffer = Buffer.from(rawBytes);

  const result = await optimizePdfBuffer(rawBuffer);
  assert.equal(result.originalSize, rawBuffer.length);
  assert.equal(result.optimized, true);
  assert.ok(result.optimizedSize < result.originalSize, 'optimized PDF should be smaller');
  assert.equal(result.buffer.subarray(0, 5).toString('ascii'), '%PDF-');
});

test('pdfOptimizer safely returns original buffer when input is corrupt or non-PDF', async () => {
  const garbage = Buffer.from('not-a-valid-pdf-document');
  const result = await optimizePdfBuffer(garbage);
  assert.equal(result.optimized, false);
  assert.equal(result.savedBytes, 0);
  assert.equal(result.buffer, garbage);
});

test('pdfOptimizer skips buffers larger than 8 MB RAM-safe threshold cleanly', async () => {
  const { MAX_PDF_OPTIMIZE_BYTES } = await import('../src/lib/pdfOptimizer.js');
  const oversized = Buffer.alloc(MAX_PDF_OPTIMIZE_BYTES + 16, 0x20);
  const result = await optimizePdfBuffer(oversized);
  assert.equal(result.optimized, false);
  assert.equal(result.skippedReason, 'EXCEEDS_RAM_SAFE_LIMIT');
  assert.equal(result.buffer, oversized);
});
