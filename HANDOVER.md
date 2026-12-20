# Interview Copilot — Technical Handover

> **Documentation entry point:** Start with [`docs/00-DOCUMENTATION-INDEX.md`](docs/00-DOCUMENTATION-INDEX.md). It links the complete technical handover, ten subject-specific documents, existing competitor research, and the seven committed Phase 3 Hopper reports. This file remains the quick-start historical handover.

Last updated: 20 December 2026

## 1. Project objective

Build a desktop interview-practice and assistance application using Electron and OpenAI account authentication rather than a Gemini API-key integration.

The project combines:
1. A customized OpenCluely Electron application.
2. OpenAI's Sign in with ChatGPT DevKit.
3. An initial Electron scaffold for future development.

The intended workflow includes capturing interview audio, distinguishing interviewer and candidate speech where technically possible, transcribing speech, maintaining interview context, and generating useful response suggestions.

This is an experimental project. Do not assume every intended workflow is currently implemented or verified.

## 2. Repository layout

- `interview-copilot/` — Initial Electron scaffold.
- `OpenCluely/` — Main application.
- `sign-in-with-chatgpt-devkit/` — Authentication SDK and examples.

The original repositories were imported using Git subtree, preserving their histories.

Original source backups are outside this repository:
- `~/Developer/OpenCluely-source-backup`
- `~/Developer/sign-in-with-chatgpt-devkit-source-backup`

Do not delete these backups until the combined repository and its remote have been independently verified.

## 3. Main application: OpenCluely

The main application is in `OpenCluely/`.

Its original upstream repository was `TechyCSR/OpenCluely`, and the customized work was committed locally on branch `v1`.

The customized integration commit is:

`fdd3522 feat: integrate ChatGPT account authentication and interview assistance`

The previous local backup commit is:

`7c1b20d Backup working OpenCluely before OpenAI migration`

The customized work includes:
- Replacing the Gemini integration with ChatGPT account authentication.
- Integrating the local `@siwc/local` package.
- Adding a main-process ChatGPT account service.
- Using Electron safe storage for credential protection.
- Adding account/session operations and model selection.
- Updating the LLM service for streaming responses and interview context.
- Adding interview context and preference handling.
- Updating speech and capture-related services.
- Adding a macOS Swift OCR component and related integration.
- Adding tests and technical documentation.

These are implementation changes, not proof that every workflow works end to end.

### Important files to inspect

- `OpenCluely/src/services/chatgpt-account.cjs`
- `OpenCluely/src/services/llm.service.js`
- `OpenCluely/src/core/config.js`
- `OpenCluely/src/services/speech.service.js`
- `OpenCluely/main.js`
- `OpenCluely/preload.js`
- `OpenCluely/package.json`
- `OpenCluely/env.example`

The exact implementation should be established by reading the current source rather than relying exclusively on this summary.

## 4. OpenAI Sign in with ChatGPT DevKit

The SDK is located at:

`sign-in-with-chatgpt-devkit/`

Its original repository is:

`openai/sign-in-with-chatgpt-devkit`

The local package used by OpenCluely is:

`sign-in-with-chatgpt-devkit/packages/local`

The OpenCluely package dependency is a relative file dependency:

`file:../sign-in-with-chatgpt-devkit/packages/local`

Do not rename or move either directory without updating the dependency and reinstalling packages.

Read the DevKit's own README, security documentation, license, and third-party notices before making changes.

## 5. Authentication and AI integration

The customized application was designed to use ChatGPT account authentication through the local DevKit rather than a Gemini API key.

The account service is intended to handle:
- Sign-in.
- Session management.
- Model listing and selection.
- Response streaming.
- Connection testing.
- Disconnection.

The implementation uses Electron's main process for sensitive account operations and Electron safe storage.

Do not expose access tokens or authentication credentials to the renderer process.

Do not log secrets or commit local environment files.

Do not assume ChatGPT account authentication guarantees access to every model or API capability. Verify actual account access and SDK behavior.

## 6. Audio capture and transcription

The intended application should support interview audio capture and transcription.

Previous development identified an important limitation: renderer-side `getUserMedia` microphone capture does not automatically capture the other participant's audio in Zoom or Google Meet.

The existing implementation needs explicit verification of:
- Microphone input.
- System/meeting audio capture.
- Permission handling.
- Audio-device selection.
- Audio stream separation.
- Speaker identification.
- Transcription accuracy and latency.
- Cancellation and cleanup.

Do not claim interviewer/candidate speaker separation works until it has been tested with real, independently identifiable audio streams.

A previous separate Whisper environment encountered a PyTorch native-extension import failure under Python 3.15. That result should not be treated as proof that the current repository's transcription environment fails. Test the current environment independently.

## 7. Installation and development

Start by inspecting:
- `OpenCluely/README.md`
- `OpenCluely/CLAUDE.md`
- `OpenCluely/package.json`
- `sign-in-with-chatgpt-devkit/README.md`
- `sign-in-with-chatgpt-devkit/packages/local/package.json`

The root repository does not currently define a unified workspace or root-level development scripts.

Install dependencies separately according to each project's instructions.

For the customized application, ensure the local SDK package exists at the expected sibling path before installing dependencies.

Do not commit:
- `node_modules`
- `.env` or other local secrets
- Python virtual environments
- Downloaded Whisper models
- Generated build output
- Authentication or session files

The root `.gitignore` and application-specific ignore files contain exclusions for these categories.

## 8. Known limitations and outstanding work

The following require verification or further development:

1. **Real authentication:** Verify sign-in, callback handling, session persistence, token refresh, sign-out, and relaunch behavior.
2. **Real AI requests:** Verify model listing and an actual streamed response using the intended account.
3. **Model compatibility:** Verify supported models and response formats.
4. **Audio capture:** Verify microphone and meeting/system audio independently.
5. **Speaker identification:** Verify whether interviewer and candidate streams can be distinguished reliably.
6. **Transcription:** Verify the current Whisper or alternative speech provider environment.
7. **Latency:** Measure end-to-end capture, transcription, and response latency.
8. **Cancellation:** Test stopping an in-progress request and cleaning up audio resources.
9. **macOS compatibility:** Test permissions, OCR, packaging, and application startup on the target macOS version.
10. **Regression testing:** Verify existing application functionality after the AI integration.

The previous implementation was not fully validated against every real-world meeting and authentication scenario.

## 9. Security and privacy

- Never commit `.env`, tokens, cookies, or account credentials.
- Keep authentication operations in the Electron main process.
- Review IPC boundaries before exposing new functionality.
- Request only necessary microphone, accessibility, and screen/audio permissions.
- Be transparent to interview participants about recording or processing where applicable.
- Do not implement covert recording or functionality intended to evade meeting or proctoring safeguards.
- Review the DevKit security documentation before changing authentication behavior.

## 10. Git and licensing

The combined repository preserves the histories of both imported projects through Git subtree.

The root project does not replace or override the licenses of its components.

In particular:
- Review `OpenCluely/LICENSE`.
- Review `sign-in-with-chatgpt-devkit/LICENSE`.
- Preserve `sign-in-with-chatgpt-devkit/THIRD_PARTY_NOTICES.md`.
- Check the DevKit's noncommercial license terms before commercial use or redistribution.

Do not assume that the whole combined repository is available under one permissive license.

## 11. Recommended development order

1. Read the source and documentation for the authentication service.
2. Verify a real sign-in and session lifecycle.
3. Verify a real streamed AI response.
4. Verify microphone capture.
5. Implement and verify meeting/system audio capture.
6. Establish reliable speaker separation.
7. Verify transcription and latency.
8. Test the complete interview workflow.
9. Test packaging and macOS permissions.
10. Document verified behavior and remaining limitations.

## 12. Current Git state at handover

The combined repository was initialized on `main`.

Original histories were imported from:
- OpenCluely branch `v1`.
- Sign in with ChatGPT DevKit branch `main`.

The original source directories were moved outside the combined repository as backups before subtree imports.

The customized OpenCluely commit and the DevKit commit are preserved in the combined history.

The combined repository has been published to the public GitHub remote. The expanded documentation is being maintained under `docs/`; check the latest `main` branch history for the exact current commit.
