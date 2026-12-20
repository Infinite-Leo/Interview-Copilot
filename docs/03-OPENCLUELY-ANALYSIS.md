# OpenCluely V1 Source and Customization Analysis

## Base
The app is based on OpenCluely V1 (Electron), not the distinct upstream V2 Tauri/Rust/Svelte rebuild. Imported source history is retained under `OpenCluely/`.

## Customization
- Removed the active `@google/genai` provider dependency.
- Added sibling-local `@siwc/local` DevKit dependency.
- Added `src/services/chatgpt-account.cjs` as main-process wrapper.
- Reworked `src/services/llm.service.js` for account-based ChatGPT text streaming.
- Changed configuration assumptions from Gemini API key to ChatGPT model selection.
- Added/revised interview context/preferences, capture/OCR and lifecycle handling.

## Source map
| File | Responsibility |
|---|---|
| `main.js` / `preload.js` | Main process and renderer bridge |
| `src/managers/window.manager.js` | Electron window lifecycle |
| `src/managers/session.manager.js` | Session context |
| `src/services/llm.service.js` | Prompting and response stream |
| `src/services/chatgpt-account.cjs` | ChatGPT account wrapper |
| `src/services/speech.service.js` | Speech orchestration |
| `src/services/whisper-worker.service.js` | Whisper worker lifecycle |
| `src/core/whisper-installer.js` | Whisper setup |
| `src/services/capture.service.js` / `ocr.service.js` | Capture and OCR |
| `src/services/interview-context.js` | Interview context |
| `src/core/interview-preferences.js` | Preferences |

## Current gaps
Interview context and candidate preferences exist, but there is no robust sourced personal knowledge store/document ingestion workflow. Specialized prompts may not consistently reach the primary response path. Session state may diverge between main process and renderer. Mic capture does not establish system audio. OCR does not provide image reasoning. Static audit records pause/stop, display and window lifecycle defects.

## Detailed audits
- [V1 feature audit](../OpenCluely/docs/feature-audit-v1.md)
- [Product implementation audit](../OpenCluely/docs/product-implementation/implementation-audit.md)
- [Architecture findings](../OpenCluely/docs/competitor-intelligence/architecture-findings.md)

Use Git history to distinguish inherited and customized code; not every file was written from scratch.
