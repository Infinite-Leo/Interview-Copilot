# Evidence Index

This index records the supplied Phase 3 observations. Paths are reproduced only where supplied. No extra addresses, symbols, or binary paths are inferred. Confidence describes the evidence type, not certainty about unobserved runtime behavior.

| ID | Product / artifact | Path or identity | Architecture / location | Observation | Evidence type and confidence | Limitations |
|---|---|---|---|---|---|---|
| H-ENV-01 | Hopper | `/Users/anubhabdas/Applications/Hopper Disassembler.app` | macOS GUI; version 6.7.0-demo, build 42.6320128 | GUI launched and used | Supplied environment observation | No project file or screenshots saved. |
| H-ENV-02 | Hopper CLI | Wrapper existed; exact path not supplied | CLI | `hopper --help` failed because Hopper could not be located through Spotlight | Supplied environment observation | No successful CLI analysis. |
| H-ENV-03 | Hopper Python support | Hopper command field visible | GUI support | Support loaded; no script executed | Supplied environment observation | No Python-derived evidence. |
| H-CLU-01 | Cluely main executable | `/Applications/Cluely (New).app/Contents/MacOS/Cluely (New)` | Universal arm64 and x86_64; Electron 40.8.0 | Version 2.1.47; bundle ID `com.cluely.app.april22`; Team ID `89PS65RKC6`; labels `EntryPoint`, `ElectronInitializeICUandStartNode`, `ElectronMain` | Static metadata and labels; moderate for identity/startup classification | Labels are consistent with Electron startup; application JavaScript behavior is not established. |
| H-CLU-02 | Cluely `window-animations.node` | Exact on-disk path not supplied | ARM64 Mach-O native module | `Init` at `0x8d4`; Node-API registration at `0x8a8`; `DisableWindowAnimations` at `0x924`; partial disassembly references N-API buffer checks and AppKit selectors | Function-level static inspection; moderate for a native animation-control bridge | Runtime invocation and exact call path unconfirmed. |
| H-CLU-03 | Cluely `audiotee` | Exact on-disk path not supplied | ARM64 Mach-O native component | Labels `audiotee.AudioRecorder`, `AudioBuffer`, `AudioStreamBasicDescription`, `_main`; dependencies AVFAudio, CoreAudio, AVFoundation, CoreMedia, Swift runtime libraries | Static labels and dependencies; moderate for audio-related classification | Recorder implementation, source captured, and runtime use unconfirmed. |
| H-PAR-01 | ParakeetAI main executable | `/Applications/ParakeetAI.app/Contents/MacOS/ParakeetAI` | Universal arm64 and x86_64; Electron 45.2.2 | Version 3.10.119; bundle ID `org.parakeetai.ParakeetAI`; Team ID `836KU58BNR`; labels `EntryPoint`, `ElectronInitializeICUandStartNode`, `ElectronMain` | Static metadata and labels; moderate for identity/startup classification | No application JavaScript behavior established. |
| H-PAR-02 | `parakeetai-native.darwin-arm64.node` | Bundle-relative identity; exact full path not supplied | ARM64 Mach-O Node module | Imports `AudioObjectGetPropertyData`, `AudioObjectGetPropertyDataSize`; strings mention audio input processes, device enumeration, system-audio access, and platform limitations; dependencies AudioUnit, AudioToolbox, CoreAudio, OpenAL, CoreMIDI | Static imports, strings, and dependencies; moderate for audio-system integration | Individual implementations, capture behavior, and runtime use unconfirmed. |
| H-ASAR-01 | Cluely ASAR package analysis | `@oxc-parser/binding-darwin-arm64/parser.darwin-arm64.node` | Bundle-level analysis | Integrity mismatch reported | Static package-analysis result; limited | Record-and-continue yielded no usable result; no application-level conclusions. |
| H-ASAR-02 | ParakeetAI ASAR package analysis | `dist/main/parakeetai-native.darwin-arm64.node` | Bundle-level analysis | Integrity mismatch reported | Static package-analysis result; limited | Record-and-continue yielded no usable result; no application-level conclusions. |

## Evidence not available

- **Hopper project files:** none were saved.
- **Screenshots:** none were saved.
- **Runtime captures:** none; neither competitor app was launched.
- **Successful CLI output:** none; `hopper --help` failed.
- **Executed Hopper Python scripts:** none.

## Cross-cutting limitations

No independent verification was performed for system-audio capture, microphone capture, speaker diarization, transcription quality, response latency, OCR, screen capture, image or diagram understanding, or actual AI-provider requests. No private user data, credentials, cookies, or private session contents were inspected. A symbol, dependency, or string reference is not proof of runtime use.
