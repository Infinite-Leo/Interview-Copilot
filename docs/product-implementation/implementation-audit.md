# OpenCluely Product Implementation Audit

**Audit date:** 2026-12-18

**Repository:** `OpenCluely` (Electron V1)

**Method:** Read-only source, configuration, tests, implementation documentation, and competitor intelligence review. No application source was changed. No tests or runtime checks were run during this audit; no competitor app was launched or benchmarked.

## Executive summary

OpenCluely has a working-shaped Electron architecture and source paths for microphone transcription, ChatGPT text streaming, interview response preferences, visible windows, and user-triggered screenshot OCR. The current uncommitted implementation is materially ahead of the older V1 audit documents. However, this audit did not verify the app at runtime, so no product feature is labeled **IMPLEMENTED AND VERIFIED**.

The biggest functional gaps are system/interviewer audio, speaker separation, specialized coverage across interview domains, visual understanding, and sourced personal knowledge. The most urgent reliability issue is that pause does not guard every capture path: screenshot OCR checks pause only before asynchronous capture/OCR work, and the exposed area-capture IPC bypasses the pause check. A renderer microphone permission race can also leave a stream alive after stop. Those should be addressed before adding system audio or document ingestion.

## Current architecture

| Layer | Current implementation |
|---|---|
| Desktop shell | Electron entry point is [`main.js`](../../main.js). `ApplicationController` initializes the app, services, IPC, shortcuts, onboarding, and windows. Electron is declared in [`package.json`](../../package.json). |
| Windows and UI | [`src/managers/window.manager.js`](../../src/managers/window.manager.js) creates separate main toolbar, chat, response, settings, and onboarding `BrowserWindow`s. Renderers are HTML/CSS/JS (`index.html`, `chat.html`, `llm-response.html`, `settings.html`, `onboarding.html`) and use the allowlisted [`preload.js`](../../preload.js) bridge. `nodeIntegration` is disabled and `contextIsolation` is enabled in [`src/core/config.js`](../../src/core/config.js). |
| Audio and transcription | [`src/services/speech.service.js`](../../src/services/speech.service.js) selects Azure Speech or local Whisper. Whisper uses voice activity detection/manual capture and can call the persistent Python worker in [`src/services/whisper-worker.service.js`](../../src/services/whisper-worker.service.js), falling back to the Whisper CLI. macOS and Windows microphone PCM is captured by Web Audio in [`src/ui/main-window.js`](../../src/ui/main-window.js); Linux uses `node-record-lpcm16` with `arecord`/`sox`. |
| Interview flow | `main.js` coalesces transcript fragments, applies heuristic question and duplicate checks from [`src/services/interview-context.js`](../../src/services/interview-context.js), builds responses through [`src/services/llm.service.js`](../../src/services/llm.service.js), and routes stream events to the UI. |
| ChatGPT account and model | [`src/services/chatgpt-account.cjs`](../../src/services/chatgpt-account.cjs) wraps the local `@siwc/local` package. Credentials stay in the main process and use Electron `safeStorage`. The app exposes sign-in, session status, model listing/selection, text streaming, cancellation, connection test, and disconnect through main-process IPC. |
| Session and preferences | [`src/managers/session.manager.js`](../../src/managers/session.manager.js) holds the model context in memory. [`src/core/interview-preferences.js`](../../src/core/interview-preferences.js) stores response mode, length, and a manually entered candidate profile as JSON in Electron `userData`. The chat renderer separately persists up to 500 UI messages in localStorage. |
| Screen context | [`src/services/capture.service.js`](../../src/services/capture.service.js) uses Electron `desktopCapturer`; [`src/services/ocr.service.js`](../../src/services/ocr.service.js) invokes macOS Vision or external Tesseract. `main.js` sends extracted text to the text model. No image is sent to the current ChatGPT request path. |

### ChatGPT integration: actual boundary

The app wrapper calls the SDK methods `getSession`, `signIn`, `listModels`, `streamResponse`, `testConnection`, and `disconnect`. It sends the selected model, system instructions, and text input assembled by OpenCluely. The inspected SDK implementation stores OAuth credentials encrypted using the supplied Electron-backed encryption provider, checks ChatGPT usage sharing, lists models through the OpenAI models API, and sends text to the OpenAI Responses API. The SDK OAuth scopes include identity/profile/email, offline access, and direct token use; the app wrapper returns only connection status, sharing state, profile label, and error to its UI. **This is account authorization for model requests; it is not access to ChatGPT Memory or prior ChatGPT conversations.**

No app call site reads ChatGPT history or Memory, and the SDK surface used by this app provides no such retrieval operation. Do not use browser cookies, private tokens, or undocumented endpoints. A legitimate personal knowledge feature can avoid a full ChatGPT history export by accepting user-selected resume/job files, explicit profile facts, and optionally user-curated excerpts or a supported official export file. Imported facts should be previewed, editable, attributed to their source, and deleted on request. Historical messages must not be treated as current facts without user review.

## Feature-by-feature status

Status labels describe source implementation. Where the behavior has not been exercised, that uncertainty is explicit.

### A. Audio and speaker intelligence

| Requirement | Status | Source findings |
|---|---|---|
| Microphone capture | **PARTIALLY IMPLEMENTED** | Azure and Whisper paths exist. macOS/Windows Whisper uses renderer `getUserMedia`; Linux uses external recorder tools. Device selection, permission/error recovery, packaged behavior, and transcription quality have not been tested. |
| System/interviewer audio capture | **NOT IMPLEMENTED** | No loopback or shared-tab audio capture service exists. Current code captures the local microphone. Competitor Phase 3 native audio imports are static observations only and do not change this conclusion. |
| Separate interviewer and candidate speech | **NOT IMPLEMENTED** | No separate capture streams/source labels are present. Microphone audio alone cannot reliably identify who spoke. |
| Speaker identification and diarization | **NOT IMPLEMENTED** | No speaker embedding, diarization model, or attributed transcript event is implemented. |
| Accurate streaming transcription | **PARTIALLY IMPLEMENTED** | Azure emits interim and final events. Whisper processes VAD/manual segments and emits final text; it does not provide equivalent live partial text. No word-error-rate or latency results were collected. |
| Technical vocabulary recognition | **NOT IMPLEMENTED** | No domain lexicon, phrase hints, custom vocabulary, or technical-language accuracy evaluation is present. Language/model selection is not a substitute for verified technical recognition. |
| Question, answer, interruption, and follow-up detection | **PARTIALLY IMPLEMENTED** | `isLikelyInterviewQuestion` and `detectInterviewQuestionType` use regex/heuristics; exact repeated questions are suppressed and speech is coalesced. No speaker attribution, interruption classifier, robust turn model, or false-positive evaluation exists. |
| Audio pause/resume/stop lifecycle | **PARTIALLY IMPLEMENTED** | Manual/VAD start-stop and a settings pause/resume control exist. Pause clears pending speech and cancels active LLM requests, but screenshot/capture paths and asynchronous microphone startup are not fully guarded. |

### B. Interview response engine

| Requirement | Status | Source findings |
|---|---|---|
| Real-time response generation | **IMPLEMENTED BUT UNVERIFIED** | Chat and speech call ChatGPT through `LLMService`; streaming deltas are routed to chat/overlay. No end-to-end account request was exercised during this audit. |
| Streaming answers | **IMPLEMENTED BUT UNVERIFIED** | The SDK accepts a stream callback and `AbortSignal`; renderers build and update response bubbles. Provider, model, rendering, and cancellation behavior need a live synthetic check. |
| Follow-up context | **PARTIALLY IMPLEMENTED** | Main-process session events are passed into the request path and recent user/assistant messages are included. State is in memory and limited to recent turns; no durable session restore or verified multi-turn test exists. |
| Concise, natural interview answers | **PARTIALLY IMPLEMENTED** | Mode and response-length instructions exist in `buildInterviewInstructions`. Prompt adherence and spoken usability are not evaluated. |
| Technical explanations, code, algorithms, complexity | **PARTIALLY IMPLEMENTED** | A DSA prompt and C, C++, JavaScript, Python, and Java selector exist. However, `PromptLoader` loads only `dsa`, and the current interview-response path builds general interview instructions rather than composing the DSA prompt. No code correctness/complexity test has run. |
| No fabricated personal experience | **PARTIALLY IMPLEMENTED** | The prompt instructs the model not to invent personal facts and uses placeholders when profile information is absent. It is instruction-level mitigation, not a factuality guarantee; no response audit has been performed. |
| Configurable response length and answer style | **IMPLEMENTED BUT UNVERIFIED** | Settings persist interview mode and `quick`/`standard`/`detailed` length; the settings renderer exposes candidate fields. Mode/style compliance and restart persistence were not exercised. |

### C. Personal knowledge and ChatGPT account

| Requirement | Status | Source findings |
|---|---|---|
| ChatGPT sign-in and model selection | **IMPLEMENTED BUT UNVERIFIED** | OAuth sign-in, usage-sharing check, model list/selection, streaming, connection test, disconnect, and encrypted credentials are wired through a main-process wrapper. No live account flow was run. |
| Access to ChatGPT Memory or old conversations | **BLOCKED** | The app and inspected SDK calls do not expose history/Memory retrieval. No documented integration was identified in this code. Do not attempt private endpoints or browser-profile access. |
| User-provided candidate profile | **PARTIALLY IMPLEMENTED** | Mode/length and bounded text fields persist in `userData`; the main process puts those facts in model instructions. There is no document extraction, per-fact source, retrieval/search, review workflow, or encryption for this profile file. |
| Secure, permission-based personal knowledge layer | **NOT IMPLEMENTED** | No import permission flow, source attribution, fact confirmation, conflict handling, retention controls, retrieval index, or dedicated knowledge store exists. |

### D. Technical interview coverage

| Domain | Status | Current coverage |
|---|---|---|
| DSA and competitive programming | **PARTIALLY IMPLEMENTED** | DSA prompt, selected-language instructions, and code-fence normalization exist. The main interview response path does not compose the specialized prompt, and answer correctness is untested. |
| C, C++, JavaScript, Python, Java, and OOP | **PARTIALLY IMPLEMENTED** | These languages can be selected for DSA/code output. No language-specific/OOP topic curricula or tests exist. |
| DBMS, OS, networks, software engineering | **NOT IMPLEMENTED** | No dedicated prompt, mode validation, or domain-specific test fixture. |
| Cybersecurity, SOC, SIEM, MITRE ATT&CK, OWASP | **NOT IMPLEMENTED** | No dedicated prompt or verified coverage. |
| AI, ML, deep learning, data science | **NOT IMPLEMENTED** | PromptLoader returns only DSA; no specialized question/answer path is present. |
| Cloud, DevOps, Docker, CI/CD | **NOT IMPLEMENTED** | No dedicated prompt or verified coverage. |
| System design and architecture | **PARTIALLY IMPLEMENTED** | A `system-design` mode asks for requirements, components, data flow, scale, and trade-offs. There is no diagram/image understanding or diagram rendering. |
| HR, behavioral, and project interviews | **PARTIALLY IMPLEMENTED** | HR/behavioral/resume modes and candidate fields exist. STAR is prompt guidance only; facts, tone, and answer quality are untested. |

### E. Visual and document intelligence

| Requirement | Status | Source findings |
|---|---|---|
| User-initiated screenshot capture | **PARTIALLY IMPLEMENTED** | Toolbar action and global shortcut invoke full-display capture. The capture defaults to the primary display; area capture is exposed by IPC but no renderer selection workflow was found. |
| OCR and code extraction | **PARTIALLY IMPLEMENTED** | macOS Vision and Tesseract produce plain text. No OCR/code fixture accuracy test has run; layout, indentation, and code semantics are not preserved reliably by a plain text extraction contract. |
| Understanding coding questions and diagrams | **PARTIALLY IMPLEMENTED** | OCR text is sent to the text model with an explicit text-only prompt. The SDK path rejects image input. Diagrams, layout, arrows, and visual relationships are not understood by the current flow. |
| Resume and document ingestion | **PARTIALLY IMPLEMENTED** | User can paste resume summary/job description/profile text into settings. No file chooser, PDF/DOCX parsing, validation, or document source tracking exists. |
| Answers grounded in supplied material | **PARTIALLY IMPLEMENTED** | Interview instructions include profile and recent text context. There are no citations/provenance or retrieval checks; profile fields can be large and are sent as part of the request. |
| Explain text-only model limitations | **PARTIALLY IMPLEMENTED** | The current LLM explicitly rejects image payloads and the screenshot route uses OCR text. The UI does not yet consistently explain that diagram/image reasoning is unavailable. |

### F. Desktop experience

| Requirement | Status | Source findings |
|---|---|---|
| Compact and expanded layouts | **PARTIALLY IMPLEMENTED** | Main toolbar can shrink horizontally and expands to content; chat and response are separate windows. No unified compact/expanded workspace preference exists. |
| Always-on-top support | **PARTIALLY IMPLEMENTED** | Some macOS window constructors pass `level: 'floating'`, while the shared `alwaysOnTop` option is false. There is no user setting or verified cross-platform behavior. |
| Configurable window positioning | **PARTIALLY IMPLEMENTED** | Windows are positioned relative to cursor-nearest display, can be dragged/moved, and response/main binding has a gap setting. User-selected positions/layout are not persisted. |
| Clear recording/capture indicators | **PARTIALLY IMPLEMENTED** | Mic recording state is rendered and speech status events are broadcast. There is no full status model for audio source, OCR-in-progress, LLM request, permissions, or pause that is visible from every window. |
| Reliable pause, resume, and stop | **PARTIALLY IMPLEMENTED** | Main-process pause/resume, mic stop, request cancellation, and chat stop button exist. The Settings-only pause access and capture races limit reliability. |
| Session history and settings persistence | **PARTIALLY IMPLEMENTED** | Candidate preferences and environment settings persist. The chat renderer stores up to 500 messages locally, but model context in `SessionManager` is memory-only; the two histories can diverge and have separate clear actions. |
| Visible, user-controlled operation | **IMPLEMENTED BUT UNVERIFIED** | README says windows remain visible to sharing/recording tools; source contains no hide-from-capture feature. Global hide/show exists as ordinary UI behavior and has a stale-response issue described below. |

## Existing bugs and technical limitations

These are static-source findings and should be confirmed with targeted tests before fixes are merged.

1. **Pause can race screenshot OCR.** `triggerScreenshotOCR()` checks `isAssistancePaused` once, then awaits capture and OCR before calling the LLM. If the user pauses during either await, the flow can still submit screen text. `capture-area` IPC calls capture directly without checking pause.
2. **Microphone permission/start race.** On macOS/Windows, `recording-started` triggers async `getUserMedia`. If stop/pause occurs before permission resolves, the renderer's stop handler may run before `_mediaStream` exists; the pending promise can then create a live stream after stop. The callback's `isRecording` guard prevents PCM sends, but does not stop that newly created track.
3. **Hide-all leaves response window visible.** `WindowManager.hideAllWindows()` explicitly excludes `llmResponse`, so a previous answer can remain on screen after the global visibility toggle.
4. **Multi-monitor capture can disagree with overlay placement.** Window tracking follows the display under the cursor, while capture defaults to the primary display. Screen-source selection matches thumbnail dimensions heuristically, which is ambiguous when displays share dimensions.
5. **Display listener cleanup is incomplete.** `destroyAllWindows()` clears the interval watcher but does not remove the three `screen` event listeners. Reinitialization could register duplicates.
6. **OCR context is tagged incorrectly in session state.** The OCR path calls `addUserInput(text, { source: 'screen-ocr' })`, while `SessionManager.addUserInput` expects the source string. This records a chat-input action and object-valued source metadata instead of a clean screen-OCR source.
7. **UI and model histories diverge.** Chat UI history persists in renderer localStorage; LLM context is the in-memory main-process session. Clearing UI history does not necessarily clear model context, and the app has no durable session model that reconciles both.
8. **Logs may include sensitive context.** `main.js` logs transcript previews and response/fallback previews; Winston writes local rotating logs. Redaction, retention disclosure, and user-visible deletion are not comprehensive.
9. **Prompt assets are inconsistent.** [`prompts/programming.md`](../../prompts/programming.md) asks not to reveal AI assistance and requests step-by-step thought process. It is not loaded by `PromptLoader` (which filters to DSA), but should be corrected or removed from future prompt use to match the project's transparent, concise-answer requirements.
10. **Feature metadata is stale.** `docs/feature-audit-v1.md` predates the current untracked interview profile/preferences, pause controls, account wrapper, and OCR service. Use this report's source inventory as the current baseline; keep historical docs intact.

## Dependencies and integration requirements

- **Desktop:** Electron `^42.11.4`, electron-builder, local HTML renderers, main-process IPC.
- **ChatGPT:** `@siwc/local` is declared as `file:../sign-in-with-chatgpt-devkit/packages/local`, so installs/builds depend on that sibling package being present. The inspected package uses encrypted local credentials, OpenAI client code, `jose`, and `proper-lockfile`. Reproducible CI/distribution should remove the undeclared sibling-directory assumption.
- **Speech:** Azure SDK `microsoft-cognitiveservices-speech-sdk` and configured Azure key/region; local `openai-whisper`, Python with `torch`/`numpy`, model weights, and optional persistent worker; `node-record-lpcm16` plus platform recorder tools (`sox` or `arecord`) for the native Linux path. Azure sends audio to a cloud STT service; local Whisper can remain on-device after model download.
- **Screen/OCR:** Electron `desktopCapturer`; macOS Swift/Vision helper; Tesseract executable on Windows/Linux. Tesseract is not an npm dependency and may be absent. Screen Recording and microphone permissions need OS-level verification.
- **Knowledge import (future):** Add a file-picker boundary, size/type limits, parsers selected for packaged Electron/Node compatibility, a local indexed store, source provenance, deletion, and user review. Do not import a full ChatGPT archive by default or silently send all imported material to the model.

## Prioritized implementation roadmap

### P0 — Capture and response reliability

1. Make pause/stop atomic across mic startup, screenshot capture/OCR, area capture, typed requests, and all LLM streams. Recheck pause after awaits, invalidate pending capture generations, stop tracks when late permission resolves, and suppress late outputs. Keep pause/resume visible and make status available from the toolbar/chat.
2. Fix stale UI and history boundaries: hide/dismiss old response on hide-all, expose one clear session action that clears both UI and model context, and define whether chat history persists.
3. Resolve monitor selection using display identity and one selected-display state shared by window positioning and capture. Implement a real area-selection UI or remove the unused API until it exists.
4. Establish a testable microphone baseline for Whisper and Azure on macOS/Windows/Linux, including final trailing speech, denial, missing recorder, pause and stop.

### P1 — Useful interview intelligence

5. Make the response engine compose domain prompts correctly. Keep question/follow-up classification conservative, include source and speaker as `unknown` unless a source proves identity, and test the current session context/duplicate rules.
6. Add domain modules and test rubrics for DSA/code, OOP, DBMS, OS, networks, software engineering, security/SOC/OWASP/MITRE, AI/ML/data science, cloud/DevOps, system design, and behavioral/project answers. Do not present a domain as supported until its acceptance tests pass.
7. Add a reviewed personal knowledge layer: import selected resume/job-description files or user-curated excerpts, extract candidate facts with source references, let the user confirm/edit/delete, and retrieve only relevant facts. Never claim access to ChatGPT Memory/history.

### P2 — Visual context and desktop experience

8. Validate OCR on text and code; show extracted text and its source before using it. Add multimodal support only after the chosen account API/model demonstrably accepts images, and clearly state when the path is text-only.
9. Build explicit session controls and diagnostics for capture source, permissions, provider/model, transcription status, active generation, pause state, and request errors. Keep windows visible and do not add concealment or monitoring evasion.
10. Add durable, opt-in session history with encryption/retention/delete behavior, then improve compact/expanded layouts, position persistence, and always-on-top configuration per platform.

## Testing plan and acceptance criteria

The following are proposed tests; none were run as part of this audit.

| Test area | Acceptance criteria |
|---|---|
| Pause and stop invariants | With permission prompt, audio capture, screenshot OCR, and LLM request each deliberately delayed, pausing prevents new capture/network sends, stops every mic track, clears buffers, cancels active generation, suppresses late deltas/finals, and resuming does not restart capture. Cover each IPC entry point. |
| Microphone/transcription | With synthetic/consented clips per OS and both providers: exact start/stop status; final trailing words retained; no repeated or hallucinated empty turns; stable VAD boundaries; record word error rate and capture-to-final latency against a labeled fixture; permission denial and missing `sox`/`arecord` fail clearly. |
| Source and speaker attribution | Until system audio is implemented, UI and prompts identify the source as microphone and speaker as unknown. For any future loopback path, use separate labeled channels and prove they are not mixed before claiming interviewer/candidate separation. Diarization acceptance requires a labeled multi-speaker test set and published precision/recall. |
| Question and follow-up detection | A labeled set includes interviewer questions, candidate answers, greetings, interruptions, unfinished fragments, and follow-ups. Define precision/recall targets before coding; no answer is emitted for non-questions; repeated turns are suppressed; follow-up context selects the correct prior turn. |
| Response engine | Mocked stream tests cover chunks, failure, cancellation, and no late output; live tests use synthetic no-PII prompts only. Record first-token and total latency. Score concise/standard/detailed adherence, language/code correctness, complexity correctness, and grounded personal answers; no unsupported biography is stated when profile facts are absent. |
| Domain coverage | Each listed domain has a versioned question set and expert-reviewed answer rubric. Code tasks compile/run against expected cases; complexity is checked; security answers identify framework/context accurately; system-design answers cover constraints, data flow, scale, failure modes, and trade-offs. Domain remains unsupported until tests pass. |
| ChatGPT account boundary | Mocked and authorized-account tests confirm only status/model/text request data crosses the wrapper; credentials never enter renderer IPC or logs; disconnect removes local credentials. Verify model list and a small synthetic streamed response. No browser cookies, private endpoints, or ChatGPT-history claims. |
| Personal knowledge | Test selected-file import with size/type limits, text extraction, source attribution, user confirmation/edit/delete, conflicting/stale facts, retrieval precision, and prompt injection in source documents. Confirm only relevant approved facts are sent; deletion removes both source and indexed facts. |
| Screenshot/OCR/vision | User action is required; correct display is captured; code/text fixtures meet agreed character/line accuracy; OCR output is previewed/attributed; unsupported diagrams are explicitly described as text-only. Any future image request must prove the selected SDK/model receives the image bytes, not a placeholder string. |
| Desktop lifecycle | Manual checks on macOS, Windows, and Linux verify recording indicators, visible pause, no stale response after hide-all, two-monitor selection/scale behavior, window placement persistence, always-on-top preference, app restart, and clean shutdown/reinitialize without duplicate listeners. |
| Persistence/privacy | Restart tests distinguish UI transcript from model context; clear/delete controls clear the intended data; settings/profile file permissions and log redaction are verified; retention behavior is documented and bounded. |

## Risks and unresolved questions

- **Quality risk:** Existing prompt heuristics and model instructions can still misclassify turns, produce incorrect technical answers, or fabricate facts. Prompts alone do not establish answer quality.
- **Privacy risk:** Transcripts, profile fields, and OCR text are sensitive. Candidate profile JSON and renderer localStorage are not encrypted by the account credential mechanism; logging and retention need explicit controls.
- **Audio/platform risk:** System audio requires separate platform APIs, permissions, source identity, and per-OS maintenance. Static competitor imports do not prove a reusable implementation.
- **Provider risk:** ChatGPT models and usage-sharing behavior can change. The SDK currently supports text request streaming only in this app path; account sharing consent and service availability must be shown clearly.
- **Build risk:** The local `file:` dependency on a sibling package makes clean installs and releases dependent on filesystem layout. Confirm packaging, native/external speech tools, and macOS permission strings on clean machines.
- **Personal data risk:** Any ChatGPT export or resume can contain stale, contradictory, sensitive, or assistant-authored content. Treat imported text as untrusted input and require user confirmation before facts become profile context.
- **Unresolved product questions:** Which operating systems are release-critical first? Is system-audio capture in scope for all platforms or one platform at a time? Should session history persist by default or only by explicit opt-in? Which user-visible active-assistance status should be present in every window? What latency and transcription quality targets make a live answer useful?

## First implementation recommendation

Start with **P0.1: make pause/stop atomic across audio, screenshots/OCR, area capture, and answer generation**. First add regression tests for the screenshot pause race and late `getUserMedia` resolution, then change the main-process capture lifecycle so no work can start or continue after pause. This protects user control, closes the most consequential correctness gap, and gives later system-audio and document work a reliable lifecycle boundary.

## Reviewed documentation

- `README.md`, `CLAUDE.md`, `docs/feature-audit-v1.md`.
- Competitor reports: `docs/competitor-intelligence/architecture-findings.md`, `feature-comparison.md`, `implementation-roadmap.md`, `cluely-audit.md`, `parakit-audit.md`.
- All seven Phase 3 Hopper reports under `docs/competitor-intelligence/phase-3-hopper/`. They contain static findings only; no competitor runtime behavior is assumed.
