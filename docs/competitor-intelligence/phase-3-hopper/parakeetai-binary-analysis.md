# ParakeetAI Binary Analysis

## Application identity and main executable

- Product version: **3.10.119**.
- Bundle ID: `org.parakeetai.ParakeetAI`.
- Application: `/Applications/ParakeetAI.app`.
- Main executable: `Contents/MacOS/ParakeetAI`.
- The main executable is a universal **arm64 and x86_64 Electron launcher**.
- Electron Framework version: **45.2.2**.
- Signing Team ID: **836KU58BNR**.
- Hopper labels included `EntryPoint`, `ElectronInitializeICUandStartNode`, and `ElectronMain`. These are consistent with Electron startup, but do not reveal application JavaScript behavior.

## `parakeetai-native.darwin-arm64.node`

The native Node module exposed audio-related imported labels including `AudioObjectGetPropertyData` and `AudioObjectGetPropertyDataSize`. Static strings referenced audio input processes, device enumeration, system-audio access, and platform limitations. Listed dependencies included AudioUnit, AudioToolbox, CoreAudio, OpenAL, and CoreMIDI.

Taken together, these are evidence of native audio-device and audio-system integration. The supplied findings do not establish the implementation behind individual functions, which inputs are actually captured, or when and how the module is used at runtime.

## Limits

ParakeetAI was not launched. Microphone or system-audio capture, source selection, diarization, transcription, and runtime module loading were not independently tested. The Electron ASAR analysis was incomplete because of an integrity mismatch affecting this module; do not infer application-level architecture from the native binary alone. See [Electron Bundle Analysis](electron-bundle-analysis.md).
