'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const { AssistanceLifecycle, LIFECYCLE_STATES: STATES } = require('../src/core/assistance-lifecycle');
const { registerCaptureIpcHandlers } = require('../src/core/capture-ipc');
const { captureAndRecognize } = require('../src/core/capture-pipeline');
const { PendingStopNotifications } = require('../src/core/pending-stop-notifications');
const { cancelResponse } = require('../src/core/response-cancellation');
const { storeTypedQuestion } = require('../src/core/typed-request');
const RendererMicCapture = require('../src/ui/renderer-mic-capture');

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

test('pause during screenshot capture suppresses all subsequent OCR and submission', async () => {
  const lifecycle = new AssistanceLifecycle();
  const capturePending = deferred();
  let ocrCalls = 0;
  let submissions = 0;
  const operation = lifecycle.runOperation((context) => captureAndRecognize(
    context,
    () => capturePending.promise,
    async () => { ocrCalls++; return { text: 'never reached' }; }
  ).then((result) => { if (!result.cancelled) submissions++; }));
  lifecycle.pause();
  capturePending.resolve({ pixels: true });
  assert.equal((await operation).status, 'cancelled');
  assert.equal(ocrCalls, 0);
  assert.equal(submissions, 0);
});

test('pause during pending OCR suppresses OCR result submission', async () => {
  const lifecycle = new AssistanceLifecycle();
  const ocrPending = deferred();
  let submissions = 0;
  const operation = lifecycle.runOperation((context) => captureAndRecognize(
    context,
    async () => ({ imageBuffer: Buffer.from('image') }),
    async () => ocrPending.promise
  ).then((result) => { if (!result.cancelled && result.ocr) submissions++; }));
  await tick();
  lifecycle.pause();
  ocrPending.resolve('late OCR');
  assert.equal((await operation).status, 'cancelled');
  assert.equal(submissions, 0);
});

test('a newer response invalidates an older screenshot still waiting for capture', async () => {
  const lifecycle = new AssistanceLifecycle();
  const capturePending = deferred();
  const firstResponse = lifecycle.beginResponse();
  const operationToken = lifecycle.beginOperation();
  let ocrCalls = 0;
  const operation = captureAndRecognize({
    isCurrent: () => lifecycle.isOperationCurrent(operationToken) && lifecycle.isResponseCurrent(firstResponse)
  }, () => capturePending.promise, async () => { ocrCalls++; return { text: 'stale' }; });
  lifecycle.beginResponse();
  capturePending.resolve({ imageBuffer: Buffer.from('image') });
  assert.equal((await operation).cancelled, true);
  assert.equal(ocrCalls, 0);
});

for (const destination of [STATES.PAUSED, STATES.STOPPED]) {
  test(`${destination.toLowerCase()} before getUserMedia resolves stops the late stream`, async () => {
    const permission = deferred();
    let stoppedTracks = 0;
    let attachedStreams = 0;
    const mic = new RendererMicCapture({
      getUserMedia: () => permission.promise,
      onStream: () => { attachedStreams++; return true; }
    });
    const start = mic.start(1);
    mic.stop(1);
    permission.resolve({ getTracks: () => [{ stop: () => { stoppedTracks++; } }] });
    assert.equal(await start, false);
    assert.equal(stoppedTracks, 1);
    assert.equal(attachedStreams, 0);
  });
}

test('repeated start shares one pending permission request and pause/resume allows a fresh capture', async () => {
  const permission = deferred();
  let requests = 0;
  let stoppedTracks = 0;
  const mic = new RendererMicCapture({
    getUserMedia: () => { requests++; return permission.promise; },
    onStream: () => true
  });
  const first = mic.start(7);
  const duplicate = mic.start(7);
  assert.equal(requests, 1);
  mic.stop(7);
  permission.resolve({ getTracks: () => [{ stop: () => stoppedTracks++ }] });
  assert.deepEqual(await Promise.all([first, duplicate]), [false, false]);
  assert.equal(stoppedTracks, 1);

  const lifecycle = new AssistanceLifecycle();
  assert.equal(lifecycle.beginCapture().accepted, true);
  assert.equal(lifecycle.beginCapture().duplicate, true);
  assert.equal(lifecycle.pause(), true);
  assert.equal(lifecycle.pause(), false);
  assert.equal(lifecycle.resume(), true);
  assert.equal(lifecycle.resume(), false);
  assert.equal(lifecycle.beginCapture().accepted, true);
});

test('late OCR completion after stop is invalidated', async () => {
  const lifecycle = new AssistanceLifecycle();
  const ocrPending = deferred();
  let resultPresented = false;
  const operation = lifecycle.runOperation((context) => captureAndRecognize(
    context,
    async () => ({ imageBuffer: Buffer.from('image') }),
    async () => ocrPending.promise
  ).then((result) => { if (!result.cancelled) resultPresented = true; }));
  const stop = lifecycle.beginStop(STATES.STOPPED);
  lifecycle.finishStop(stop);
  ocrPending.resolve('late');
  assert.equal((await operation).status, 'cancelled');
  assert.equal(resultPresented, false);
});

test('every registered capture IPC route enforces lifecycle and invalidates late area captures', async () => {
  const handlers = new Map();
  const ipcMain = { handle: (name, handler) => handlers.set(name, handler) };
  const lifecycle = new AssistanceLifecycle();
  const areaPending = deferred();
  let screenshotCalls = 0;
  let areaCalls = 0;
  registerCaptureIpcHandlers(ipcMain, {
    lifecycle,
    captureService: { captureAndProcess: () => { areaCalls++; return areaPending.promise; } },
    triggerScreenshotOCR: () => { screenshotCalls++; return { success: true }; },
    requireTrustedSender: () => true
  });
  lifecycle.pause();
  assert.equal((await handlers.get('take-screenshot')({})).cancelled, true);
  assert.equal((await handlers.get('capture-area')({}, {})).cancelled, true);
  assert.equal(screenshotCalls, 0);
  assert.equal(areaCalls, 0);

  lifecycle.resume();
  const areaResult = handlers.get('capture-area')({}, {});
  await tick();
  lifecycle.pause();
  areaPending.resolve({ image: 'late' });
  assert.equal((await areaResult).cancelled, true);
  assert.equal(areaCalls, 1);
});

test('response generation token invalidates older completion after a newer response starts', async () => {
  const lifecycle = new AssistanceLifecycle();
  const older = lifecycle.beginResponse();
  const newer = lifecycle.beginResponse();
  assert.equal(lifecycle.isResponseCurrent(older), false);
  assert.equal(lifecycle.isResponseCurrent(newer), true);
  lifecycle.pause();
  assert.equal(lifecycle.isResponseCurrent(newer), false);
});

test('late transcription event is rejected after pause invalidates its capture id', () => {
  const lifecycle = new AssistanceLifecycle();
  const { captureId } = lifecycle.beginCapture();
  lifecycle.markCaptureActive(captureId);
  assert.equal(lifecycle.isCaptureCurrent(captureId), true);
  lifecycle.pause();
  assert.equal(lifecycle.isCaptureCurrent(captureId), false);
});

test('normal asynchronous stop remains STOPPING, accepts final transcript, and rejects rapid resume', async () => {
  const lifecycle = new AssistanceLifecycle();
  const { captureId } = lifecycle.beginCapture();
  lifecycle.markCaptureActive(captureId);
  const stopToken = lifecycle.beginStop(STATES.STOPPED, { acceptFinalTranscription: true });
  const repeatedToken = lifecycle.beginStop(STATES.STOPPED, { acceptFinalTranscription: true });
  assert.equal(repeatedToken.stopId, stopToken.stopId);
  assert.equal(lifecycle.state, STATES.STOPPING);
  assert.equal(lifecycle.resume(), false);
  assert.equal(lifecycle.canAcceptTranscription(captureId), true);
  assert.equal(lifecycle.finishStop(stopToken), true);
  assert.equal(lifecycle.state, STATES.STOPPED);
  assert.equal(lifecycle.canAcceptTranscription(captureId), false);
  assert.equal(lifecycle.beginCapture().accepted, true);
});

test('pause supersedes graceful final-transcript acceptance while stopping', () => {
  const lifecycle = new AssistanceLifecycle();
  const { captureId } = lifecycle.beginCapture();
  lifecycle.markCaptureActive(captureId);
  lifecycle.beginStop(STATES.STOPPED, { acceptFinalTranscription: true });
  const cancelledStop = lifecycle.beginStop(STATES.PAUSED);
  assert.equal(lifecycle.canAcceptTranscription(captureId), false);
  assert.equal(lifecycle.isResponseCurrent(lifecycle.beginResponse(captureId)), false);
  assert.equal(lifecycle.finishStop(cancelledStop), true);
  assert.equal(lifecycle.state, STATES.PAUSED);
});

test('typed requests reject PAUSED and STOPPING before storing, while STOPPED remains available', () => {
  const lifecycle = new AssistanceLifecycle();
  const stored = [];
  const add = (text, source) => stored.push({ text, source });
  assert.equal(storeTypedQuestion(lifecycle, '  Explain a hash map  ', add).success, true);
  assert.deepEqual(stored, [{ text: 'Explain a hash map', source: 'chat' }]);

  lifecycle.pause();
  assert.equal(storeTypedQuestion(lifecycle, 'paused question', add).success, false);
  const stopping = new AssistanceLifecycle();
  stopping.beginStop(STATES.STOPPED);
  assert.equal(storeTypedQuestion(stopping, 'question during stop', add).success, false);
  assert.equal(stored.length, 1);
});

test('stop notification tracker handles synchronous, asynchronous, repeated and missing events without stale IDs', () => {
  const notifications = new PendingStopNotifications();
  notifications.expect(1);
  assert.equal(notifications.consume(1), true); // event delivered synchronously
  assert.equal(notifications.size, 0);

  notifications.expect(2);
  assert.equal(notifications.consume(2), true); // event delivered asynchronously
  notifications.clear(2); // stop completion cleanup is idempotent
  assert.equal(notifications.size, 0);

  // Already-stopped and no-longer-recording captures have no event to consume;
  // completion cleanup still removes an expectation if one was registered.
  notifications.expect(3);
  notifications.clear(3);
  assert.equal(notifications.expect(null), false);
  assert.equal(notifications.size, 0);
});

test('cancelling with no active response preserves the completed response window', () => {
  let hidden = 0;
  let invalidated = 0;
  let cancelled = 0;
  let cancellationEvents = 0;
  const cancel = (active) => cancelResponse({
    active,
    invalidate: () => { invalidated++; },
    cancelRequests: () => { cancelled++; return active ? 1 : 0; },
    hideResponse: () => { hidden++; },
    notifyCancelled: () => { cancellationEvents++; }
  });
  assert.equal(cancel(false), 0);
  assert.equal(hidden, 0);
  assert.equal(invalidated, 0);
  assert.equal(cancellationEvents, 0);
  assert.equal(cancel(true), 1);
  assert.equal(hidden, 1);
  assert.equal(invalidated, 1);
  assert.equal(cancelled, 1);
  assert.equal(cancellationEvents, 1);
});

test('preload exposes only the fixed response-cancel event listener through its safe bridge', () => {
  const exposed = {};
  const listeners = new Map();
  const ipcRenderer = {
    on: (channel, handler) => listeners.set(channel, handler),
    invoke: async () => undefined,
    send() {}
  };
  const electron = {
    contextBridge: { exposeInMainWorld: (name, api) => { exposed[name] = api; } },
    ipcRenderer
  };
  const preloadSource = fs.readFileSync(path.join(__dirname, '..', 'preload.js'), 'utf8');
  vm.runInNewContext(preloadSource, { require: (name) => name === 'electron' ? electron : require(name), console });
  let received = null;
  exposed.electronAPI.onTranscriptionLlmResponseCancelled((_event, data) => { received = data; });
  listeners.get('transcription-llm-response-cancelled')({}, { messageId: 'response-1' });
  assert.deepEqual(received, { messageId: 'response-1' });
  assert.equal(exposed.electronAPI.ipcRenderer, undefined);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'chat.html'), 'utf8'), /onTranscriptionLlmResponseCancelled/);
});
