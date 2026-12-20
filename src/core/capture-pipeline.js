'use strict';

async function captureAndRecognize({ isCurrent }, capture, recognize) {
  const captured = await capture();
  if (!isCurrent()) return { cancelled: true };
  if (!captured?.imageBuffer?.length) throw new Error('Failed to capture screenshot image');

  const recognized = await recognize(captured.imageBuffer);
  if (!isCurrent()) return { cancelled: true };
  return { capture: captured, ocr: recognized, cancelled: false };
}

module.exports = { captureAndRecognize };
