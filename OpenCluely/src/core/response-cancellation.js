'use strict';

function cancelResponse({ active, invalidate, cancelRequests, hideResponse, notifyCancelled = () => {}, explicitDismiss = false }) {
  if (!active && !explicitDismiss) return 0;
  invalidate();
  const cancelled = cancelRequests();
  if (active) notifyCancelled();
  if (cancelled > 0 || explicitDismiss) hideResponse();
  return cancelled;
}

module.exports = { cancelResponse };
