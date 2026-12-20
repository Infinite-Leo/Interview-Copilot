# ParakeetAI Desktop Audit

**Audit date:** 2026-12-18  
**Method:** local bundle metadata and package manifest; official public product, download, privacy, and release documentation. The installed app was not running. No account sign-in or live call was performed. “Parakit AI” was resolved to the installed product branded **ParakeetAI**.

## Identification

| Item | Finding |
|---|---|
| Installed app | `ParakeetAI.app` |
| Version | `3.10.119` (bundle and packaged manifest agree) |
| Path | `/Applications/ParakeetAI.app` |
| Bundle ID | `org.parakeetai.ParakeetAI` |
| Publisher evidence | Packaged manifest author is `ParakeetAI`; signature Team ID is `836KU58BNR`; signing authority string was unavailable. |
| Runtime | Electron: bundle contains Electron Framework and app.asar; manifest main is `./dist/main/main.js`. The executable is a universal x86_64/arm64 Mach-O. |
| Packaged dependencies | The app.asar package manifest lists no runtime dependencies; production bundles may contain bundled code, so this does not imply a dependency-free implementation. |
| Local support data | `~/Library/Application Support/parakeetai-desktop` is about 7.5 MB. Chromium profile files exist; their contents were not opened. The preferences plist contained only generic macOS keys. |
| Source availability | ParakeetAI describes itself as a managed, not open-source product. Its [GitHub organization](https://github.com/ParakeetAI) exposes `parakeetai-desktop-releases`, a release/issues repository rather than application source. |

## User-visible capabilities

The following are **official claims**; they were not verified by running the app:

- The official [product site](https://www.parakeet-ai.com/) describes automatic or manually triggered answers, live transcription, resume/job-description/document context, selectable AI models, coding answers, system-design diagrams, screenshots, transcripts, and AI notes.
- Official [download documentation](https://www.parakeet-ai.com/download) describes Windows and macOS desktop apps, and a desktop Chrome workflow. The desktop app is described as capturing computer audio and microphone input; the browser workflow uses shared-tab audio. The local package is Electron, but audio capture internals were not inspected.
- The official [privacy policy](https://www.parakeet-ai.com/privacy-policy) states that interview audio is streamed to Speechmatics for transcription, and that transcript plus attached resume/job description/notes/screenshots/files can be sent to the session’s selected AI provider. The policy names OpenAI, Google, Anthropic, and Cerebras and describes exceptions/fallbacks. These disclosures are relevant to any OpenCluely provider-routing or privacy UI design.
- The website describes document indexing and answer personalization. Its public disclosures mention Pinecone for document indexing; retrieval quality and exact index boundaries were not independently tested.
- Official pages advertise hidden-from-screen-share behavior. This feature is deliberately **not** recommended for OpenCluely. OpenCluely should show a clear active-assistance/recording indicator and pause capture and generation when the user pauses.

| Capability | Evidence status |
|---|---|
| Question detection and auto-answer | Officially described, not runtime-tested. |
| Manual Answer and Auto Answer controls | Public product page shows both modes; runtime behavior unverified. |
| Follow-up and session continuity | Session transcripts/notes and calls are described; no live session was tested. |
| Resume, job description, notes, and documents | Officially described as context sources; extraction/retrieval behavior unverified. |
| Technical/coding and system design | Official material describes code suggestions/explanations and diagrams; quality not tested. |
| Microphone plus computer audio | Official download/FAQ claims; actual macOS source separation, device selection, latency, and reliability were not measured. |
| Transcription engine | Privacy policy names Speechmatics; latency/accuracy and diarization are unverified. |
| Screenshot/OCR/vision | Official pages describe screenshot/photo/PDF/code inputs. Whether ordinary OCR or vision is used per model/path is not fully verifiable from the inspected materials. |
| AI provider/model choices | Official pages name several model providers; exact model availability changes and was not checked in a signed-in session. |
| Session history and transcripts | Officially described; storage and deletion behavior not verified locally. |
| Source code | Not found in the public org; the visible GitHub repository is for desktop releases/issues. |

## Privacy and inspection limits

No cookie, token, profile database, local conversation, transcript, or application log was inspected. The local support folder appears to be a Chromium/Electron profile; contents were intentionally left untouched. No network/API traffic was captured. The privacy summary above comes from the vendor’s published policy, not from observed runtime traffic.

## Sources

- [ParakeetAI product site](https://www.parakeet-ai.com/)
- [ParakeetAI download guide](https://www.parakeet-ai.com/download)
- [ParakeetAI privacy policy](https://www.parakeet-ai.com/privacy-policy)
- [ParakeetAI GitHub organization](https://github.com/ParakeetAI)
- [ParakeetAI desktop releases](https://github.com/ParakeetAI/parakeetai-desktop-releases/releases)
