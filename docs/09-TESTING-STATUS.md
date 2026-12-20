# Testing and Verification Status

## Evidence vocabulary
- **Implemented:** source code exists.
- **Static-inspected:** source or bundle metadata inspected.
- **Mock-tested:** tests use simulated dependencies/fixtures.
- **Isolated experiment:** component tested outside complete app.
- **User-observed:** reported by project owner.
- **Live-verified:** exercised against real dependency in target app.
- **Unverified:** evidence insufficient.

## Evidence matrix
| Area | Evidence available | Does not prove |
|---|---|---|
| Combined repo | Subtree history and successful push recorded | Clean clone/build by another developer. |
| OpenCluely V1 | Source and imported history | Production stability. |
| Cluely desktop | Local bundle metadata/static reports | Runtime behavior, private request flow, source recovery. |
| Seven Hopper reports | Files committed | Findings beyond each report's evidence. |
| ChatGPT integration | Wrapper/service source; owner-reported earlier success | Current live OAuth, durable login, stream reliability. |
| DevKit tests | Synthetic package tests | Live account flow in Electron. |
| Interview workflow | Source and selected tests | Full end-to-end interview. |
| Microphone | Renderer capture/speech source | Runtime permission, accuracy, latency on all devices. |
| Whisper | Isolated Python 3.14.4 transcription diagnostic | Electron worker or live meeting integration. |
| System audio | No verified independent source | Meeting audio capture. |
| Diarization | No validated labeled results | Interviewer/candidate identity. |
| Screenshot/OCR | Capture/OCR source | Correct display, OCR quality, diagram understanding. |
| Meet visibility | Owner-observed regression | Root cause or verified fix. |
| Packaging | Dependency inventory | Clean-machine release. |

## Existing automated tests
- `OpenCluely/tests/assistance-lifecycle.test.js`
- `OpenCluely/tests/interview-context.test.js`
- `OpenCluely/tests/llm-interview.test.js`
- `OpenCluely/tests/logger.test.js`
- `OpenCluely/tests/speech-stop-lifecycle.test.js`

Inspect test files and package scripts before assuming all run. Mocked tests are not live-provider tests.

## Release test plan
**Auth/LLM:** clean sign-in, cancellation, restart persistence, model list/selection, real stream, provider error, cancellation, sign-out, latency and token redaction.

**Audio:** permission granted/denied, unavailable device, short/long clips, final trailing speech, pause during permission, stop during transcription, worker crash/restart, transcript quality and latency. Test Azure and Whisper separately.

**Capture/UI:** single/multiple displays, scaling, display changes, permissions, source identity, OCR accuracy, pause during pending OCR, all-window hide/show, listener cleanup.

**Privacy/persistence:** verify profile/history/log locations, clear/delete behavior, retention, and absence of credentials in renderer storage/logs/repository.

**Packaging:** fresh clone, documented install, build, launch, sign-in, permissions, OCR, speech dependencies, reinstall/upgrade, each supported OS.

## Test record template
```text
Test ID:
Date:
Commit:
OS / hardware:
Setup:
Input fixture (consented/synthetic):
Steps:
Expected:
Actual:
Result: PASS / FAIL / BLOCKED / NOT RUN
Evidence/log path (redacted):
Known limitations:
```
A proposed test is not a completed test.
