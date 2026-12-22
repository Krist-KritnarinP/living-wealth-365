import { PDFDocument } from 'pdf-lib';

// Lossless structural PDF optimization via pdf-lib (object streams + unused metadata strip).
// Never alters image resolution or fails an upload: returns the original buffer on any edge case.
export async function optimizePdfBuffer(inputBuffer) {
  if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length === 0) {
    return {
      buffer: inputBuffer,
      originalSize: inputBuffer?.length || 0,
      optimizedSize: inputBuffer?.length || 0,
      savedBytes: 0,
      optimized: false,
    };
  }

  const originalSize = inputBuffer.length;
  try {
    const doc = await PDFDocument.load(inputBuffer, {
      ignoreEncryption: false,
      updateMetadata: false,
    });

    const savedBytesArr = await doc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
    });

    const outBuffer = Buffer.from(savedBytesArr);
    if (outBuffer.length > 0 && outBuffer.length < originalSize) {
      return {
        buffer: outBuffer,
        originalSize,
        optimizedSize: outBuffer.length,
        savedBytes: originalSize - outBuffer.length,
        optimized: true,
      };
    }
  } catch (err) {
    // Encrypted, non-standard, or already-packed PDF: safely keep original bytes
    console.warn('[PDF Optimizer] Skipped (keeping original):', err?.message || err);
  }

  return {
    buffer: inputBuffer,
    originalSize,
    optimizedSize: originalSize,
    savedBytes: 0,
    optimized: false,
  };
}
