# Current Architecture

Scope: customized OpenCluely V1 Electron app in `OpenCluely/`. This is source-oriented documentation, not runtime certification.

```text
Electron
├── Main process: windows, IPC, sessions, capture, OCR, speech, LLM
│   └── ChatGPT account wrapper -> @siwc/local DevKit
├── Preload: explicit renderer IPC bridge
└── Renderer: toolbar, chat, response, settings, onboarding
```

## Key source files
- `main.js`, `preload.js`: Electron entry and renderer bridge.
- `src/managers/window.manager.js`: window creation/position/lifecycle.
- `src/managers/session.manager.js`: in-memory session context.
- `src/core/config.js`, `src/core/interview-preferences.js`: config and preferences.
- `src/services/llm.service.js`: prompt/request/stream lifecycle.
- `src/services/chatgpt-account.cjs`: main-process account wrapper.
- `src/services/capture.service.js`, `ocr.service.js`: screen capture and OCR.
- `src/services/speech.service.js`, `whisper-worker.service.js`: speech pipeline.
- `src/core/whisper-installer.js`: Whisper environment/model setup.

## ChatGPT request flow
Renderer asks through preload; main process invokes account wrapper and local DevKit; LLM service constructs an interview-context text request; response chunks are forwarded to renderer. Cancellation must abort work and suppress late chunks. A logged-in state or mocked test does not prove live streaming.

## Audio and visual flow
Renderer `getUserMedia` captures microphone input, not by itself remote meeting audio/system loopback. Screen capture is performed through Electron desktop capture; OCR converts pixels to text. OCR text is not image/diagram understanding. Independent mic/system streams and speaker diarization are not established.

## State and build constraints
Credentials are intended to remain in protected main-process storage. Preferences/profile fields use app user data; session context is in memory; renderer chat history may persist separately. These stores can diverge. The dependency `"@siwc/local": "file:../sign-in-with-chatgpt-devkit/packages/local"` requires the sibling DevKit directory at install/build time.

## Security requirements
Keep tokens out of renderer state/logs; narrow and validate preload IPC; do not log transcripts or sensitive OCR; make capture visible and user-controlled; obtain consent for future system audio; treat imported documents as untrusted. Do not implement screen-share concealment or monitoring evasion.
