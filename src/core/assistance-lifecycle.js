'use strict';

const STATES = Object.freeze({
  STOPPED: 'STOPPED',
  STARTING: 'STARTING',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  STOPPING: 'STOPPING'
});

const DESTINATIONS = new Set([STATES.STOPPED, STATES.PAUSED]);

class AssistanceLifecycle {
  constructor() {
    this.state = STATES.STOPPED;
    this.revision = 0;
    this.captureId = null;
    this.responseId = 0;
    this._nextCaptureId = 0;
    this._nextOperationId = 0;
    this._nextResponseId = 0;
    this._nextStopId = 0;
    this._activeStopId = null;
    this._stopDestination = STATES.STOPPED;
    this._acceptFinalTranscription = false;
  }

  snapshot() {
    return { state: this.state, revision: this.revision, captureId: this.captureId };
  }

  canStartOperation() {
    return this.state !== STATES.PAUSED && this.state !== STATES.STOPPING;
  }

  beginCapture() {
    if (!this.canStartOperation()) {
      return { accepted: false, reason: this.state.toLowerCase(), captureId: this.captureId };
    }
    if (this.state === STATES.STARTING || this.state === STATES.ACTIVE) {
      return { accepted: false, duplicate: true, captureId: this.captureId };
    }
    const captureId = ++this._nextCaptureId;
    this.captureId = captureId;
    this.state = STATES.STARTING;
    return { accepted: true, captureId };
  }

  markCaptureActive(captureId) {
    if (this.state !== STATES.STARTING || this.captureId !== captureId) return false;
    this.state = STATES.ACTIVE;
    return true;
  }

  isCaptureCurrent(captureId) {
    return captureId != null && captureId === this.captureId &&
      (this.state === STATES.STARTING || this.state === STATES.ACTIVE);
  }

  canAcceptTranscription(captureId) {
    return this.isCaptureCurrent(captureId) || (
      captureId != null && captureId === this.captureId &&
      this.state === STATES.STOPPING && this._acceptFinalTranscription
    );
  }

  beginOperation() {
    if (!this.canStartOperation()) return null;
    return { revision: this.revision, operationId: ++this._nextOperationId };
  }

  isOperationCurrent(token) {
    return !!token && token.revision === this.revision && this.canStartOperation();
  }

  async runOperation(operation) {
    const token = this.beginOperation();
    if (!token) return { status: 'cancelled', reason: this.state.toLowerCase() };
    try {
      const value = await operation({
        token,
        isCurrent: () => this.isOperationCurrent(token)
      });
      if (!this.isOperationCurrent(token)) return { status: 'cancelled', reason: 'invalidated' };
      return { status: 'completed', value };
    } catch (error) {
      if (!this.isOperationCurrent(token)) return { status: 'cancelled', reason: 'invalidated' };
      throw error;
    }
  }

  beginResponse(captureId = null) {
    const duringGracefulStop = captureId != null && this.canAcceptTranscription(captureId);
    if (!this.canStartOperation() && !duringGracefulStop) return null;
    const token = { revision: this.revision, responseId: ++this._nextResponseId, captureId };
    this.responseId = token.responseId;
    return token;
  }

  isResponseCurrent(token) {
    if (!token || token.revision !== this.revision || token.responseId !== this.responseId) return false;
    if (this.canStartOperation()) return true;
    return this.state === STATES.STOPPING && token.captureId != null &&
      this.canAcceptTranscription(token.captureId);
  }

  invalidateResponses() {
    this.responseId = ++this._nextResponseId;
  }

  beginStop(destination = STATES.STOPPED, { acceptFinalTranscription = false } = {}) {
    if (!DESTINATIONS.has(destination)) throw new Error(`Invalid lifecycle destination: ${destination}`);
    if (this.state === STATES.STOPPING) {
      const acceptsFinal = destination === STATES.STOPPED && acceptFinalTranscription;
      if (this._acceptFinalTranscription && !acceptsFinal) {
        this.revision++;
        this.invalidateResponses();
      }
      this._stopDestination = destination;
      this._acceptFinalTranscription = acceptsFinal;
      return { stopId: this._activeStopId, destination };
    }
    this.revision++;
    this.invalidateResponses();
    this._stopDestination = destination;
    this._acceptFinalTranscription = destination === STATES.STOPPED && acceptFinalTranscription;
    this._activeStopId = ++this._nextStopId;
    this.state = STATES.STOPPING;
    return { stopId: this._activeStopId, destination };
  }

  finishStop(token) {
    if (!token || token.stopId !== this._activeStopId || this.state !== STATES.STOPPING) return false;
    this.state = this._stopDestination;
    this.captureId = null;
    this._activeStopId = null;
    this._acceptFinalTranscription = false;
    return true;
  }

  pause() {
    if (this.state === STATES.PAUSED) return false;
    const token = this.beginStop(STATES.PAUSED);
    this.finishStop(token);
    return true;
  }

  resume() {
    if (this.state !== STATES.PAUSED) return false;
    this.revision++;
    this.state = STATES.STOPPED;
    return true;
  }
}

module.exports = { AssistanceLifecycle, LIFECYCLE_STATES: STATES };
