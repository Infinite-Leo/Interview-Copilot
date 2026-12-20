# Native Framework Inventory

This inventory compares frameworks, libraries, and native modules observed in the supplied Hopper analysis. Dependencies indicate linkage or references; they do not prove that a feature is exercised at runtime.

| Product / binary | Observed frameworks, libraries, or labels | What the observations suggest | Confidence and limits |
|---|---|---|---|
| Cluely main executable | Electron Framework **40.8.0**; `EntryPoint`, `ElectronInitializeICUandStartNode`, `ElectronMain` | Electron application startup path | Metadata and labels are consistent with Electron. They say nothing conclusive about application JavaScript or runtime features. |
| Cluely `window-animations.node` | Node-API registration; AppKit selectors; `Init`; `DisableWindowAnimations` | Native bridge for controlling window animation behavior | Function-level static inspection; the call path and runtime invocation were not confirmed. |
| Cluely `audiotee` | AVFAudio, CoreAudio, AVFoundation, CoreMedia, Swift runtime; `audiotee.AudioRecorder`, `AudioBuffer`, `AudioStreamBasicDescription` | Native audio-related component, with Apple audio framework linkage | Recorder behavior and the audio source were not confirmed. |
| ParakeetAI main executable | Electron Framework **45.2.2**; `EntryPoint`, `ElectronInitializeICUandStartNode`, `ElectronMain` | Electron application startup path | Metadata and labels are consistent with Electron; application JavaScript behavior remains unknown. |
| ParakeetAI `parakeetai-native.darwin-arm64.node` | AudioUnit, AudioToolbox, CoreAudio, OpenAL, CoreMIDI; imports `AudioObjectGetPropertyData`, `AudioObjectGetPropertyDataSize`; audio-related strings | Native audio-device and audio-system integration | Imported labels and strings do not establish actual capture, function-level behavior, or runtime use. |

## Architectural reading

The observed layout separates an Electron launcher from native modules that interface with platform frameworks. This suggests a division where Electron provides the application shell and selected native components can bridge to macOS facilities. The supplied evidence does not establish which JavaScript code loads those modules or how requests flow between renderer, preload, main process, and native code.

## Comparison notes

- Both main executables expose standard Electron startup labels; those labels are not evidence of product-specific features.
- Cluely's `audiotee` has audio framework dependencies and audio type labels, while ParakeetAI's native module has audio API imports and strings about devices and system audio.
- The observed audio artifacts justify further, transparent runtime investigation of audio source selection and permissions. They do not justify claims that either product captures a particular source.
- No runtime capture, screen-sharing, transcription, or provider behavior was tested.
