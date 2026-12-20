'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const loggerPath = require.resolve('../src/core/logger');
require.cache[loggerPath] = {
  id: loggerPath,
  filename: loggerPath,
  loaded: true,
  exports: { createServiceLogger: () => ({ debug() {}, info() {}, warn() {}, error() {}, logPerformance() {} }) }
};
const workerPath = require.resolve('../src/services/whisper-worker.service');
require.cache[workerPath] = {
  id: workerPath,
  filename: workerPath,
  loaded: true,
  exports: class TestWhisperWorker {
    isConfigured() { return false; }
    releaseWhenIdle() {}
    close() {}
  }
};
const speechService = require('../src/services/speech.service');
const { AssistanceLifecycle, LIFECYCLE_STATES: STATES } = require('../src/core/assistance-lifecycle');

function configureWhisper({ captureId, segment = Buffer.alloc(64, 1), transcribe }) {
  speechService._cleanup();
  speechService.provider = 'whisper';
  speechService.available = true;
  speechService.isRecording = true;
  speechService.isProcessingAudio = false;
  speechService.isStopping = false;
  speechService.captureSessionId = captureId;
  speechService.transcriptionGeneration++;
  speechService.segmentBuffers = segment ? [segment] : [];
  speechService.segmentBytes = segment?.length || 0;
  speechService._flushQueuePromise = null;
  speechService._stopPromise = null;
  speechService._resolveStopPromise = null;
  speechService.recording = { stop() {} };
  speechService._isManualCaptureMode = () => true;
  speechService._isHallucinatedTranscript = () => false;
  speechService._transcribeWhisperBuffer = transcribe;
  speechService.whisperWorker = { releaseWhenIdle() {}, close() {} };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

test('normal manual stop flushes and accepts the final segment for its capture before STOPPED', async () => {
  let releaseTranscription;
  const transcribing = new Promise((resolve) => { releaseTranscription = resolve; });
  const lifecycle = new AssistanceLifecycle();
  const capture = lifecycle.beginCapture();
  configureWhisper({ captureId: capture.captureId, transcribe: async (audio) => {
    assert.equal(audio.length, 64);
    return transcribing;
  } });

  lifecycle.markCaptureActive(capture.captureId);
  const stopToken = lifecycle.beginStop(STATES.STOPPED, { acceptFinalTranscription: true });
  const accepted = [];
  const onTranscription = (text, info) => {
    if (lifecycle.canAcceptTranscription(info.captureId)) accepted.push({ text, captureId: info.captureId });
  };
  speechService.on('transcription', onTranscription);
  const stopping = speechService.stopRecording();
  await tick();
  assert.equal(lifecycle.state, STATES.STOPPING);
  assert.equal(lifecycle.resume(), false);
  releaseTranscription('Tell me about your project.');
  await stopping;
  assert.deepEqual(accepted, [{ text: 'Tell me about your project.', captureId: capture.captureId }]);
  assert.equal(lifecycle.finishStop(stopToken), true);
  assert.equal(lifecycle.state, STATES.STOPPED);
  assert.equal(speechService.getStatus().isStopping, false);
  speechService.removeListener('transcription', onTranscription);
});

test('pause cancellation suppresses an in-flight Whisper transcript and waits for its shutdown', async () => {
  let releaseTranscription;
  const transcribing = new Promise((resolve) => { releaseTranscription = resolve; });
  const lifecycle = new AssistanceLifecycle();
  const capture = lifecycle.beginCapture();
  configureWhisper({ captureId: capture.captureId, transcribe: () => transcribing });
  lifecycle.markCaptureActive(capture.captureId);
  const flush = speechService._flushWhisperSegment({ final: false });
  await tick();
  const stopToken = lifecycle.beginStop(STATES.PAUSED);
  const transcripts = [];
  const onTranscription = (_text, info) => {
    if (lifecycle.canAcceptTranscription(info.captureId) &&
        info.transcriptionGeneration === speechService.transcriptionGeneration) transcripts.push(info);
  };
  speechService.on('transcription', onTranscription);
  const stopping = speechService.stopRecording({ discardPendingTranscription: true });
  assert.equal(lifecycle.state, STATES.STOPPING);
  assert.equal(lifecycle.canAcceptTranscription(capture.captureId), false);
  releaseTranscription('must be discarded');
  await Promise.all([flush, stopping]);
  assert.deepEqual(transcripts, []);
  assert.equal(lifecycle.finishStop(stopToken), true);
  assert.equal(lifecycle.state, STATES.PAUSED);
  speechService.removeListener('transcription', onTranscription);
});

test('asynchronous recognizer stop is idempotent and restart becomes possible only after completion', async () => {
  let completeRecognizerStop;
  const lifecycle = new AssistanceLifecycle();
  const capture = lifecycle.beginCapture();
  configureWhisper({ captureId: capture.captureId, segment: null, transcribe: async () => '' });
  speechService.provider = 'azure';
  speechService.isRecording = true;
  speechService.recognizer = {
    stopContinuousRecognitionAsync: (success) => { completeRecognizerStop = success; },
    close() {}
  };
  speechService.audioConfig = null;
  speechService.pushStream = null;

  lifecycle.markCaptureActive(capture.captureId);
  const stopToken = lifecycle.beginStop(STATES.STOPPED);
  const firstStop = speechService.stopRecording();
  const repeatedStop = speechService.stopRecording();
  assert.equal(firstStop, repeatedStop);
  assert.equal(speechService.getStatus().isStopping, true);
  assert.equal(lifecycle.state, STATES.STOPPING);
  assert.equal(lifecycle.resume(), false);

  completeRecognizerStop();
  await firstStop;
  assert.equal(lifecycle.finishStop(stopToken), true);
  assert.equal(speechService.getStatus().isStopping, false);
  assert.equal(lifecycle.beginCapture().accepted, true);
});
