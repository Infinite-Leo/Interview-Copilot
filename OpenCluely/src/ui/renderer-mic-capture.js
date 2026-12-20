'use strict';

(function exposeRendererMicCapture(root, factory) {
  const RendererMicCapture = factory();
  if (typeof module === 'object' && module.exports) module.exports = RendererMicCapture;
  if (root) root.RendererMicCapture = RendererMicCapture;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  class RendererMicCapture {
    constructor({ getUserMedia, onStream, onStop = () => {}, onFailure = () => {} }) {
      if (typeof getUserMedia !== 'function' || typeof onStream !== 'function') {
        throw new Error('getUserMedia and onStream are required.');
      }
      this.getUserMedia = getUserMedia;
      this.onStream = onStream;
      this.onStop = onStop;
      this.onFailure = onFailure;
      this.captureId = null;
      this.stream = null;
      this.startPromise = null;
      this.active = false;
      this.requestId = 0;
    }

    start(captureId) {
      if (captureId == null) return Promise.resolve(false);
      if (this.captureId === captureId) {
        if (this.startPromise) return this.startPromise;
        if (this.active) return Promise.resolve(true);
      }
      if (this.captureId != null) this.stop(this.captureId);

      const requestId = ++this.requestId;
      this.captureId = captureId;
      this.active = false;
      const pending = this._start(captureId, requestId);
      this.startPromise = pending;
      return pending;
    }

    async _start(captureId, requestId) {
      let stream;
      try {
        stream = await this.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            sampleRate: { ideal: 16000 }
          }
        });
        if (!this._isCurrent(captureId, requestId)) {
          this._stopTracks(stream);
          return false;
        }

        this.stream = stream;
        const accepted = await this.onStream(stream, captureId, () => this._isCurrent(captureId, requestId));
        if (!this._isCurrent(captureId, requestId) || accepted === false) {
          this.stop(captureId);
          return false;
        }
        this.active = true;
        return true;
      } catch (error) {
        if (stream && !this._isCurrent(captureId, requestId)) this._stopTracks(stream);
        if (this._isCurrent(captureId, requestId)) {
          try { await this.onFailure(captureId, error); } catch (_) { /* preserve the capture error */ }
          this.stop(captureId);
        }
        return false;
      } finally {
        if (this.captureId === captureId && this.requestId === requestId) this.startPromise = null;
      }
    }

    _isCurrent(captureId, requestId) {
      return this.captureId === captureId && this.requestId === requestId;
    }

    stop(captureId = null) {
      if (captureId != null && this.captureId !== captureId) return false;
      this.requestId++;
      this.captureId = null;
      this.startPromise = null;
      this.active = false;
      const stream = this.stream;
      this.stream = null;
      try { this.onStop(); } catch (_) { /* track cleanup must still run */ }
      this._stopTracks(stream);
      return true;
    }

    _stopTracks(stream) {
      try {
        for (const track of stream?.getTracks?.() || []) {
          try { track.stop(); } catch (_) { /* stop every remaining track */ }
        }
      } catch (_) { /* ignore malformed streams */ }
    }
  }

  return RendererMicCapture;
});
