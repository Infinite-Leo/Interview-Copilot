# Phase 3 Findings: Hopper Static Analysis

## Summary

The supplied Hopper investigation found Electron-based macOS applications with separately packaged native components that reference platform audio facilities. Cluely includes an audio-related `audiotee` component and a native window-animation module. ParakeetAI includes a native module with CoreAudio-related imports and audio-device/system-audio strings. These observations identify useful areas for further investigation; they do not prove what either application captures or does at runtime.

The application-level Electron bundle investigation was incomplete. Main-process, renderer, preload, IPC, provider, persistence, and session-lifecycle behavior remain unknown. Neither application was launched for runtime validation.

## Architectural findings

### Electron shell and native responsibilities

Both main executables are universal arm64/x86_64 Electron launchers. Hopper labels (`EntryPoint`, `ElectronInitializeICUandStartNode`, and `ElectronMain`) are consistent with Electron startup. Cluely reports Electron Framework 40.8.0; ParakeetAI reports 45.2.2.

The native modules indicate a boundary where selected platform-facing capabilities may be implemented outside the JavaScript shell. Cluely's `window-animations.node` shows a Node-API registration and a function whose inspected disassembly references AppKit selectors. Its `audiotee` artifact has audio recorder/type labels and Apple audio framework dependencies. ParakeetAI's native module imports CoreAudio property APIs and includes audio-device-related strings. The evidence does not show module call sites or actual division of responsibilities across Electron processes.

### Native audio architecture

The strongest cross-product signal is native audio integration. The artifacts show relevant framework linkage, imported APIs, labels, and strings. This supports prioritizing an investigation of audio architecture, but leaves core questions unanswered: which audio sources are selected, whether microphone and system audio are separate, how permissions and user controls work, whether speakers are distinguished, and how buffers reach transcription or other processing.

No audio behavior should be attributed to either product based only on these static observations.

## Implications for OpenCluely

- Keep platform audio capture responsibilities explicit and separable from the Electron UI and application logic.
- Design future audio work around clear source identity, permission state, user-visible capture status, and pause/stop behavior.
- Treat microphone and system audio as separate capabilities that require independent implementation and validation; the supplied competitor evidence does not establish either product's runtime behavior.
- Keep claims about transcription, diarization, latency, screen capture, OCR, visual understanding, and provider requests tied to direct tests rather than binary labels or strings.
- Maintain a clear distinction between Electron bundle analysis and native-module analysis. The latter cannot establish JavaScript call paths or session lifecycle.

These are engineering implications for transparent, user-controlled functionality. This report does not recommend concealed recording, covert interview assistance, or screen-share evasion.

## Runtime validation priorities

If a separate, authorized runtime investigation is undertaken, prioritize observable and consent-based checks:

1. Determine whether each app launches and loads the identified native modules under normal, user-visible operation.
2. Verify microphone and system-audio source selection independently, including permission prompts and visible capture state.
3. Establish whether audio streams are labeled separately and whether speaker diarization is present.
4. Measure transcription quality and response latency using synthetic, non-sensitive test material.
5. Verify screen capture, OCR, image/diagram processing, and actual provider requests only through direct observation and appropriate test content.

No such runtime checks were performed in Phase 3.

## Confidence and remaining unknowns

Confidence is moderate for the reported binary identities, Electron versions, observed symbols/imports/strings, and static native audio-related classifications. Confidence is limited for any claim about how these components are used because no runtime behavior was tested and the Electron bundle analysis did not produce usable results.

Remaining unknowns include native-module load paths, JavaScript call sites, Electron process boundaries, IPC, persistence, session lifecycle, audio source and routing behavior, transcription pipeline, screen/OCR/vision flow, and AI-provider integration. No Hopper projects or screenshots were saved, so the supplied findings are not accompanied by those primary review artifacts.
