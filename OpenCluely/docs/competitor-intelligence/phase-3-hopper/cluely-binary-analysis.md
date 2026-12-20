# Cluely Binary Analysis

## Application identity and main executable

- Product version: **2.1.47**.
- Bundle ID: `com.cluely.app.april22`.
- Application: `/Applications/Cluely (New).app`.
- Main executable: `Contents/MacOS/Cluely (New)`.
- The main executable is a universal **arm64 and x86_64 Electron launcher**.
- Electron Framework version: **40.8.0**.
- Signing Team ID: `89PS65RKC6`.
- Hopper labels included `EntryPoint`, `ElectronInitializeICUandStartNode`, and `ElectronMain`. These are consistent with Electron startup; they do not reveal the behavior of the app's JavaScript.

## `window-animations.node`

Hopper identified these labels and offsets:

| Label | Offset |
|---|---:|
| `Init` | `0x8d4` |
| Node-API registration | `0x8a8` |
| `DisableWindowAnimations` | `0x924` |

Part of `DisableWindowAnimations` disassembly was inspected. It references N-API buffer checks and AppKit selectors associated with window animation behavior. This is function-level static evidence for a native window-animation control bridge. Runtime invocation was not confirmed; no claim is made that the function is called during normal app use.

## `audiotee`

Hopper loaded and analyzed the ARM64 slice. Labels included `audiotee.AudioRecorder`, `AudioBuffer`, `AudioStreamBasicDescription`, and `_main`. Listed dependencies included AVFAudio, CoreAudio, AVFoundation, CoreMedia, and Swift runtime libraries.

These observations support classifying `audiotee` as a native audio-related component. They do not establish its exact recorder implementation, whether it captures microphone or system audio, or whether it is invoked at runtime.

## Static and runtime boundary

Neither Cluely nor its modules were launched for runtime testing. Audio capture, animation-control invocation, UI behavior, and module loading remain unverified. The app.asar investigation also did not establish main-process, renderer, preload, IPC, provider, persistence, or session-lifecycle behavior; see [Electron Bundle Analysis](electron-bundle-analysis.md).
