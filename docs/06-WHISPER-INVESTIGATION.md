# Whisper and Audio Investigation

## Summary
The project explored local Whisper as a transcription path. A standalone Python test does not prove Electron worker startup, audio capture, streaming or meeting-audio operation.

## Recorded environment failure
An earlier Apple Silicon environment used Python 3.15.2, PyTorch 2.16.0, openai-whisper 20250625 and NumPy 2.5.5. PyTorch import aborted with `bad err=11 in Xbyak::Error`; Whisper import failed as a consequence. No model had been downloaded into that environment at that stage.

## Isolated successful diagnostic
A disposable Python 3.14.4 environment later used PyTorch 2.9.1 and openai-whisper 20250625. The tiny.en model downloaded and a standalone transcription test succeeded. This proves only that isolated Python environment imported packages, loaded a model and transcribed diagnostic audio. It does not prove Electron worker startup, IPC, microphone capture, system audio, latency, pause/stop reliability, diarization or packaging.

## Relevant files
- `OpenCluely/scripts/whisper_worker.py`
- `OpenCluely/src/core/whisper-installer.js`
- `OpenCluely/src/services/whisper-worker.service.js`
- `OpenCluely/src/services/speech.service.js`
- `OpenCluely/scripts/test-speech.js`

## Microphone versus meeting audio
Renderer `getUserMedia` captures microphone input. It does not by itself capture remote participant audio from Zoom, Google Meet or another meeting app. Room playback through speakers is not an independent system-audio channel. Separate mic/system streams and speaker diarization are not established.

Any future system-audio path needs explicit permission, visible status and OS-specific tests.

## Diagnostic sequence
1. Record OS, architecture, Python executable and package versions.
2. Test import/model load with exact app interpreter.
3. Process a known WAV through worker directly.
4. Launch worker from Electron; record stdout/stderr, exit code and cleanup.
5. Test permission granted/denied and unavailable device.
6. Verify final trailing speech flush.
7. Pause/stop during permission, capture and transcription; reject late streams.
8. Measure quality and capture-to-final latency against labeled fixtures.
9. Test model download and clean packaging.
10. Treat system audio and diarization as separate projects.

Original raw terminal logs, audio fixtures and exact diagnostic transcripts have not been independently located and verified as committed artifacts. Do not fabricate them; preserve originals with timestamps and redaction if recovered.
