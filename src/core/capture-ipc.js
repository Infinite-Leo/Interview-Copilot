'use strict';

function captureCancelled(reason = 'invalidated') {
  return { success: false, cancelled: true, error: `Capture cancelled (${reason}).` };
}

async function captureWithLifecycle(lifecycle, capture) {
  const result = await lifecycle.runOperation(async ({ isCurrent }) => {
    const value = await capture();
    return isCurrent() ? value : null;
  });
  if (result.status !== 'completed' || result.value == null) return captureCancelled(result.reason);
  return result.value;
}

function registerCaptureIpcHandlers(ipcMain, { lifecycle, captureService, triggerScreenshotOCR, requireTrustedSender }) {
  ipcMain.handle('take-screenshot', (event) => {
    requireTrustedSender(event);
    if (!lifecycle.canStartOperation()) return captureCancelled(lifecycle.state.toLowerCase());
    return triggerScreenshotOCR();
  });
  ipcMain.handle('capture-area', async (event, options) => {
    requireTrustedSender(event);
    if (!lifecycle.canStartOperation()) return captureCancelled(lifecycle.state.toLowerCase());
    return captureWithLifecycle(lifecycle, () => captureService.captureAndProcess(options));
  });
}

module.exports = { captureCancelled, captureWithLifecycle, registerCaptureIpcHandlers };
