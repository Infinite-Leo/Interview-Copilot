# ChatGPT Account Authentication and LLM Integration

## Objective and status
The Gemini API-key provider path was replaced with account-based ChatGPT sign-in using the local Sign in with ChatGPT DevKit package. The owner reported successful sign-in and responses during development, but the complete live lifecycle remains to be re-tested.

## Dependency
The combined repo contains `sign-in-with-chatgpt-devkit/packages/local`. OpenCluely declares:
```json
"@siwc/local": "file:../sign-in-with-chatgpt-devkit/packages/local"
```
Both sibling directories must exist in this relative layout.

## Components
- `OpenCluely/src/services/chatgpt-account.cjs`: main-process wrapper for sign-in/session, model listing/selection, connection test, response streaming and disconnect.
- `OpenCluely/src/services/llm.service.js`: interview-oriented text requests, stream events, context and cancellation.
- `sign-in-with-chatgpt-devkit/`: imported local SDK. Review its security documentation, license and dependency notices before changes.

The recorded wrapper uses Electron protected storage (`safeStorage`) and macOS Keychain-related support, restricts auth origin to `https://auth.openai.com`, and uses a local callback listener (recorded port 8787). Verify current source before refactoring.

## Intended lifecycle
1. Renderer requests sign-in through preload.
2. Main process invokes account wrapper.
3. DevKit completes authorization and local credential storage.
4. Model list/selection is obtained.
5. LLM service builds text request with interview context.
6. Wrapper streams chunks.
7. Main process forwards events to renderer.
8. Cancellation aborts work and suppresses late chunks.

## Security
Keep tokens out of renderer state, localStorage, logs, crash reports and Git. Do not read browser profiles/cookies or use undocumented private endpoints. Redact callback URLs/secrets. Test disconnect and credential deletion.

## Live verification checklist
- [ ] Clean sign-in and cancellation/retry.
- [ ] Callback listener starts, receives callback and closes.
- [ ] Session persists across restart.
- [ ] Model discovery/selection handles empty/error states.
- [ ] Real text stream; record first-token and total latency.
- [ ] Provider failures surface without secret leakage.
- [ ] Cancellation prevents late UI updates.
- [ ] Disconnect removes credentials.
- [ ] No credentials in renderer IPC or logs.
- [ ] Clean clone and packaged app can load local SDK.

The current path is text-oriented. OCR text is not image input. This integration does not grant access to ChatGPT Memory or historical ChatGPT conversations.
