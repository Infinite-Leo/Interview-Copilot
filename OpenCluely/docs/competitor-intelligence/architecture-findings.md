# Architecture Findings

**Audit date:** 2026-12-18. This is a read-only architecture comparison; no competitor code was modified and no private app data was read.

## Installed desktop bundles

| App | Local architecture evidence | Source availability |
|---|---|---|
| Cluely 2.1.47 | Electron Framework; `app.asar`; manifest main `dist-electron/main.js`; packaged updater/Sentry/audio recorder packages. | No public desktop source found. `cluely/cluely-cli` is a separate Go CLI. |
| ParakeetAI 3.10.119 | Electron Framework; `app.asar`; universal macOS binary; manifest main `dist/main/main.js`. | Vendor describes it as managed/proprietary; public GitHub organization contains desktop release/issues material, not the application source. |
| OpenCluely V1 | Electron `BrowserWindow`, HTML/JS renderers, preload IPC, main-process services, Whisper/Azure speech, ChatGPT account SDK. | Local repository source. |
| OpenCluely upstream V2 | Tauri v2, Rust, Svelte 5 according to upstream README. | Public repository, architecturally distinct from this Electron project. |

The upstream [OpenCluely README](https://github.com/TechyCSR/OpenCluely/blob/main/README.md) explicitly distinguishes its V1 Electron branch from the V2 Tauri/Rust/Svelte rebuild. Do not transplant V2 native modules into V1. The installed **Cluely product** on this Mac is itself Electron, which is separate evidence from the OpenCluely V2 architecture.

## Local support data and privacy boundary

- App-support folders exist for both competitors and contain Chromium/Electron profile artifacts. Approximate directory sizes observed: Cluely 3.4 MB and ParakeetAI 7.5 MB.
- The app-specific preference plists exposed only generic macOS preference keys. No credentials, cookies, databases, conversation data, or logs were read. No local configuration values are reproduced here.
- Neither competitor app was running in the desktop inventory. I did not launch either one, sign in, request permissions, or inspect live network traffic. As a result, local UI behavior and API requests are **not verified**.

## Publicly disclosed processing

- Cluely’s inspected public guide describes live insights, audio control, modes, and meeting notes, but does not establish the exact AI provider, request format, retention behavior, or transcription engine. [Cluely Live Insights](https://docs.cluely.com/feature/liveinsights)
- ParakeetAI’s [privacy policy](https://www.parakeet-ai.com/privacy-policy) says call audio is sent to Speechmatics for transcription; session transcript and attached context can be sent to a selected provider, with provider/fallback cases described in the policy. This is a vendor disclosure, not a packet capture. Its public pages mention external document indexing. No user content was sent or inspected.
- Public marketing claims around invisibility are not a recommendation for OpenCluely. OpenCluely’s behavior should remain visible and user-controlled.

## OpenCluely V1 source audit

Relevant current files:

- [Window manager](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/managers/window.manager.js): creates main, chat, response, Settings, and onboarding windows; uses `BrowserWindow`; tracks cursor-nearest display and handles display events.
- [Main process](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/main.js): owns capture, speech, LLM, session and settings IPC.
- [Preload](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/preload.js): exposes allowlisted IPC wrappers to renderers.
- [Capture service](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/services/capture.service.js): uses Electron `desktopCapturer` for screen thumbnails, defaults to primary display, optionally crops an image.
- [OCR service](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/services/ocr.service.js): macOS Vision helper; Tesseract command-line fallback on other platforms. The ChatGPT account wrapper is text-oriented, so OCR text is not equivalent to image/diagram understanding.
- [Interview preferences](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/core/interview-preferences.js) and [interview context](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/services/interview-context.js): local candidate profile and prompt guidance; not a personal knowledge base.
- [Session manager](/Users/anubhabdas/Developer/interview-copilot/OpenCluely/src/managers/session.manager.js): current history is in memory; durable multi-chat storage is absent.

### Reliability findings

1. `hideAllWindows()` excludes the LLM response window, so a previous answer may remain visible after the global visibility toggle.
2. Overlays are repositioned to the display under the cursor, while the capture service defaults to the primary display. These can diverge on multi-monitor setups.
3. Display event subscriptions have no teardown in `destroyAllWindows()`; reinitialization could attach duplicates. This needs a lifecycle test.
4. The screen/audio source is not split into microphone vs system-audio streams in V1; interviewer/candidate diarization is absent.
5. The supplied Google Meet screenshot shows the OpenCluely windows in the shared desktop. No capture-protection behavior is implemented in the inspected V1 source. The project will not add concealment.

Electron documents ordinary window stacking and platform limitations in its [BrowserWindow API](https://www.electronjs.org/docs/latest/api/browser-window). Screen capture permission and available capture paths are OS/version dependent in [desktopCapturer documentation](https://www.electronjs.org/docs/latest/api/desktop-capturer). Those docs do not replace runtime validation on each supported OS.

## Design consequences

- Keep Electron V1 and its ChatGPT account boundary. Preserve tokens in the main process.
- Centralize session/capture state in the main process and expose validated, narrow IPC.
- Store user knowledge under app data, not the repository. Add targeted ignore rules before any import feature.
- Use explicit provenance and user review for extracted memory; do not ingest historical statements as current truths automatically.
- First fix visible pause/stop and window/display correctness. Do not add platform-specific screen-share concealment.
