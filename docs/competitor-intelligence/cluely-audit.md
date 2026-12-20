# Cluely Desktop Audit

**Audit date:** 2026-12-18  
**Method:** local bundle metadata and package manifest; official public product documentation. The app was not running, and no sign-in, meeting, recording, private-profile, or network-inspection workflow was performed.

## Identification

| Item | Finding |
|---|---|
| Installed app | `Cluely (New).app` |
| Version | `2.1.47` (bundle and packaged manifest agree) |
| Path | `/Applications/Cluely (New).app` |
| Bundle ID | `com.cluely.app.april22` |
| Publisher evidence | Packaged manifest author is `Cluely`; code signature exposes Team ID `89PS65RKC6`; signing authority string was unavailable in this environment. |
| Runtime | Electron: bundle contains Electron Framework and app.asar; manifest main is `dist-electron/main.js`. |
| Packaged dependencies | Manifest includes Sentry for Electron, Electron updater, `node-record-lpcm16`, and supporting libraries. This is not a complete inventory of bundled/minified code. |
| Local support data | `~/Library/Application Support/cluely-v2` exists but is empty; `cluely-v2-april22` is about 3.4 MB. Its Chromium profile files were not opened. Preferences plist contained only generic macOS keys. |
| Source availability | No public source repository for the desktop product was identified. The public [Cluely CLI](https://github.com/cluely/cluely-cli) is a separate Go application, not the desktop app. |

The supplied `/System/Applications/Calendar.app` path is Apple Calendar, not Cluely. The installed Cluely app was found in `/Applications`.

## User-visible capabilities

The following are **official documentation/marketing claims**, not independent runtime verification:

- [Live Insights documentation](https://docs.cluely.com/feature/liveinsights) describes session-scoped assistance, real-time transcript-derived dynamic insights, prompt/mode selection, Ask AI, and an audio listen toggle.
- The same guide describes an explicit session end control and an audio toggle. These are good patterns for visible lifecycle and capture controls.
- Official public pages describe meeting notes and live transcription. The exact supported provider/model, retention configuration, and current latency were not established from public docs.
- The guide also describes invisibility/“stealth” workflows. Those behaviors are deliberately excluded from OpenCluely recommendations because the requested project standard requires transparent assistance and recording.

| Capability | Evidence status |
|---|---|
| Interview and general assistance modes | Documented, not runtime-tested. |
| Live question/keyword/action suggestions | Documented as transcript-derived dynamic insights, not independently tested. |
| Follow-up context | Ask AI and session context are documented; actual turn retention was not tested. |
| Resume-specific grounding | Not established by the sources inspected. |
| Technical/coding mode | Smart Mode for coding is documented; detailed subject coverage is unverified. |
| Microphone/system audio and diarization | Audio listening is documented; capture sources, diarization accuracy, and source separation were not verified. |
| OCR and image/diagram understanding | Public guide mentions screen-based help; exact OCR/vision path is not established. |
| Session transcript/notes | Meeting notes and live transcript are publicly described; persistence details are unverified. |
| AI providers/models and streaming protocol | Not established by the inspected public docs or package manifest. |
| Keyboard shortcuts | Several are documented in the guide; actual registration/conflicts were not tested. |

## Notes for OpenCluely

Useful independent patterns: session-scoped assistance, transcript-derived suggested actions, a visible listen toggle, explicit end-session control, and configurable prompt modes. Do not copy claims of invisibility or infer architecture from product marketing. The installed app is Electron; it is distinct from the public OpenCluely V2 Tauri rebuild.

## Sources

- [Cluely Live Insights guide](https://docs.cluely.com/feature/liveinsights)
- [Cluely public product page](https://cluely.com/)
- [Cluely current public product page](https://new.cluely.com/)
- [Cluely CLI repository (separate product)](https://github.com/cluely/cluely-cli)
