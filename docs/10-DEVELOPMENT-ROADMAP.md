# Development Roadmap

This is a proposal. No item is complete until its acceptance tests pass.

## P0 — Reliability and user control
1. Make pause/stop atomic across microphone permission, capture, OCR and LLM streaming; reject late media streams and chunks.
2. Fix response-window hide behavior, align overlay/capture display identity, and unregister display listeners.
3. Unify renderer history and main-process session context with explicit clear semantics.
4. Redact transcript/response logs; define retention and profile storage.
5. Complete live ChatGPT sign-in, model, stream, cancellation and disconnect verification.

**Acceptance:** lifecycle regression tests pass; manual single/multi-display tests pass; live synthetic prompt is streamed and cancelled with no secret leakage.

## P1 — Dependable speech
1. Launch Whisper worker from Electron using exact configured Python.
2. Add known WAV fixtures and transcription quality/latency metrics.
3. Test Azure separately and document cloud processing.
4. Label sources explicitly: microphone, system audio or unknown.
5. Do not claim diarization without separate channels and labeled evaluation.

**Acceptance:** Electron worker processes fixture, flushes final words, handles stop/error/permission and cleans up. System audio remains separately consented and tested.

## P2 — Interview intelligence
1. Ensure selected domain prompt reaches primary LLM request.
2. Add regression sets for DSA, OOP, DBMS, OS, networks, cybersecurity, AI/ML, cloud/DevOps, system design and behavioral/project interviews.
3. Evaluate correctness, relevance, concise style, follow-up context and factual grounding.
4. Add candidate document import only with user review, source provenance and deletion.

**Acceptance:** each advertised domain has tests and thresholds; untested domains remain experimental.

## P3 — Visual context and persistence
1. Validate OCR on code/text fixtures and expose OCR text/source to user.
2. Add image/diagram input only if selected SDK/model path demonstrably supports it.
3. Design opt-in encrypted session persistence with export/deletion.

**Acceptance:** OCR is not marketed as image reasoning; stored data has documented retention and deletion.

## P4 — Reproducible distribution
1. Resolve or document sibling-local DevKit dependency.
2. Inventory Python, Whisper weights, Tesseract, recorder binaries and native helpers.
3. Build from clean clone on supported OS versions.
4. Verify signing/notarization and permission descriptions where applicable.
5. Publish release checklist and rollback procedure.

**Acceptance:** another developer can reproduce a working build from documented steps without hidden local dependencies.

## Out of scope
Screen-share concealment, hidden capture, proctoring/monitoring evasion, private ChatGPT browser-profile access, cookies, undocumented endpoints, and claims of system audio/speaker identity/production readiness without direct evidence.
