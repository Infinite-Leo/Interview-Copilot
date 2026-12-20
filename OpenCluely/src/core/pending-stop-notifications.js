'use strict';

class PendingStopNotifications {
  constructor() {
    this.pending = new Set();
  }

  expect(captureId) {
    if (captureId == null) return false;
    this.pending.add(captureId);
    return true;
  }

  consume(captureId) {
    if (!this.pending.has(captureId)) return false;
    this.pending.delete(captureId);
    return true;
  }

  clear(captureId) {
    if (captureId == null) return false;
    return this.pending.delete(captureId);
  }

  get size() {
    return this.pending.size;
  }
}

module.exports = { PendingStopNotifications };
