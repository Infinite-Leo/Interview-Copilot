# Known Issues and Risk Register

These findings derive from the static source audit and recorded experiments. Reproduce each with regression tests before declaring it fixed.

| ID | Area | Finding | Next action |
|---|---|---|---|
| KI-01 | Pause/OCR | Pause during asynchronous capture/OCR may still allow request to proceed. | Recheck after awaits; generation token; race test. |
| KI-02 | Mic lifecycle | Late `getUserMedia` permission resolution may create stream after stop. | Invalidate pending request and stop late tracks. |
| KI-03 | Windows | `hideAllWindows()` excludes LLM response window. | Define consistent hide/dismiss semantics; test all windows. |
| KI-04 | Displays | Overlay may follow cursor display while capture defaults to primary. | Use one explicit display ID. |
| KI-05 | Display listeners | Some listeners not removed on teardown. | Store handlers and unregister. |
| KI-06 | OCR metadata | OCR path passes object where session API expects source string. | Align contract and test attribution. |
| KI-07 | History | Renderer history and main context may diverge. | One session model and clear operation. |
| KI-08 | Logging | Transcript/response previews may be written to logs. | Redact by default; retention/delete controls. |
| KI-09 | Prompt hygiene | Programming prompt asset has instructions inconsistent with transparent concise assistance; not loaded by audited PromptLoader path. | Rewrite/remove before expanding prompt routing. |
| KI-10 | Documentation | Older feature audit predates account/OCR/preferences changes. | Reconcile with newer implementation audit. |
| KI-11 | Dependency | Local SDK dependency assumes sibling DevKit folder. | Workspace/package or documented monorepo install. |
| KI-12 | Audio source | Mic path is not system audio; source separation not established. | Keep sources distinct; don't infer speaker identity. |
| KI-13 | Whisper | Isolated Python test doesn't prove Electron worker. | Electron-launched fixture test. |
| KI-14 | ChatGPT | OAuth, models, stream and cancellation need live verification. | Complete integration checklist. |
| KI-15 | Packaging | Python/model/Tesseract/recorder/native helper dependencies complicate distribution. | Clean-machine build matrix. |
| KI-16 | Screen-share behavior | Owner reported customized app differed from original in Google Meet test; root cause unknown. | Investigate ordinary window compatibility transparently; no concealment. |

Priority: first pause/stop and mic lifecycle; then windows/displays/session consistency; privacy and prompt hygiene; live ChatGPT and Electron Whisper; reproducible packaging; audio source design. For each fix record OS/build, reproduction steps, expected/actual behavior, redacted logs and regression test.
