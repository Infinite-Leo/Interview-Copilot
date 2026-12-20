# Interview Copilot — Technical Handover

Last updated: 20 December 2026

## Start here
The consolidated technical documentation is maintained in [`docs/00-DOCUMENTATION-INDEX.md`](docs/00-DOCUMENTATION-INDEX.md). Read the index and then the architecture, implementation, authentication, audio, known-issues and testing documents before changing the application.

## 1. Project objective
Build an experimental desktop interview-practice and assistance application using Electron and OpenAI account authentication rather than a Gemini API-key integration. The intended workflow includes audio capture, transcription, interview context and response suggestions. Do not assume every intended workflow is implemented or verified.

## 2. Repository layout
- `interview-copilot/` — initial Electron scaffold.
- `OpenCluely/` — main customized Electron application.
- `sign-in-with-chatgpt-devkit/` — authentication SDK and examples.
- `docs/` — consolidated engineering handover.

Original repositories were imported using Git subtree, preserving their histories. Original local backups were recorded outside this repository:
- `~/Developer/OpenCluely-source-backup`
- `~/Developer/sign-in-with-chatgpt-devkit-source-backup`

Confirm these backups still exist before any cleanup.

## 3. Main application
The main application is in `OpenCluely/`, based on OpenCluely V1 (Electron), not the distinct upstream V2 Tauri/Rust/Svelte rebuild.

Customized work includes:
- Replacing the Gemini integration with ChatGPT account authentication.
- Integrating local `@siwc/local`.
- Adding a main-process ChatGPT account service.
- Using Electron protected storage for credential handling.
- Adding account/session operations and model selection.
- Updating the LLM service for streaming responses and interview context.
- Updating interview preferences, speech and capture services.
- Adding macOS OCR integration and tests/documentation.

The recorded customized commit is `fdd3522 feat: integrate ChatGPT account authentication and interview assistance`; preceding backup commit `7c1b20d`. Verify hashes using `git log` before scripting against them.

Important files:
- `OpenCluely/src/services/chatgpt-account.cjs`
- `OpenCluely/src/services/llm.service.js`
- `OpenCluely/src/core/config.js`
- `OpenCluely/src/services/speech.service.js`
- `OpenCluely/main.js`
- `OpenCluely/preload.js`
- `OpenCluely/package.json`

## 4. Sign in with ChatGPT DevKit
The SDK is in `sign-in-with-chatgpt-devkit/`, with the local package at `sign-in-with-chatgpt-devkit/packages/local`. OpenCluely references it through:

`file:../sign-in-with-chatgpt-devkit/packages/local`

Do not move or rename either directory without updating the dependency and reinstalling packages. Review the DevKit README, security documentation, license and third-party notices before changes.

## 5. Authentication and AI integration
The account service is intended to handle sign-in, session management, model listing/selection, response streaming, connection testing and disconnect. Sensitive account operations belong in the Electron main process. Never expose tokens to renderer state or commit local environment files.

The owner reported successful sign-in and responses during earlier development. That is user-observed history, not independent verification of the current live lifecycle. Verify real sign-in, callback, persistence, model discovery, streaming, cancellation and sign-out. Do not assume account authentication grants access to every model or API capability.

## 6. Audio capture and transcription
A key known limitation: renderer-side `getUserMedia` microphone capture does not automatically capture the other participant's audio in Zoom or Google Meet. System audio, stream separation and speaker identification require separate implementation and verification.

The recorded Python 3.15.2/PyTorch 2.16.0 environment encountered a native-extension import abort. A later disposable Python 3.14.4 environment passed a standalone Whisper transcription test. Neither result proves the Electron worker works end to end. See [Whisper investigation](docs/06-WHISPER-INVESTIGATION.md).

## 7. Development setup
Inspect:
- `OpenCluely/README.md`
- `OpenCluely/CLAUDE.md`
- `OpenCluely/package.json`
- `sign-in-with-chatgpt-devkit/README.md`
- `sign-in-with-chatgpt-devkit/packages/local/package.json`

The root does not define a unified workspace or root-level development scripts. Install dependencies separately. Ensure the sibling SDK path exists before installing OpenCluely.

Do not commit `node_modules`, `.env`, Python virtual environments, downloaded Whisper models, build output, authentication/session files or local preferences.

## 8. Known issues and next work
See [known issues](docs/08-KNOWN-ISSUES.md), [testing status](docs/09-TESTING-STATUS.md) and [development roadmap](docs/10-DEVELOPMENT-ROADMAP.md). Priority work:
1. Make pause/stop atomic across permission, capture, OCR and LLM streaming.
2. Fix window/display lifecycle and session/history divergence.
3. Redact transcript/response logs and establish retention/deletion.
4. Verify live ChatGPT sign-in, models, streaming and cancellation.
5. Verify Electron-launched Whisper and microphone lifecycle.
6. Resolve the sibling-local SDK dependency for reproducible builds.
7. Verify packaging on clean machines.

## 9. Security and privacy
Never commit environment files, tokens, cookies or account credentials. Keep authentication in the main process and review IPC boundaries. Request only necessary permissions. Be transparent to participants about recording/processing where applicable. Do not implement covert recording, screen-share concealment or proctoring/monitoring evasion.

## 10. Git and licensing
The combined repository preserves imported subtree histories. The root project does not replace component licenses:
- Review `OpenCluely/LICENSE`.
- Review `sign-in-with-chatgpt-devkit/LICENSE`.
- Preserve `sign-in-with-chatgpt-devkit/THIRD_PARTY_NOTICES.md`.
- Review the DevKit Noncommercial License v1.0 before commercial use or redistribution.

Do not assume the combined repository is available under one permissive license.

## 11. Evidence discipline
Distinguish source implementation, static inspection, mocked tests, isolated experiments, user-observed behavior and live end-to-end verification. A proposed test is not a completed test. No proprietary Cluely desktop source was recovered; no verified system-audio capture, diarization or production release is claimed.
