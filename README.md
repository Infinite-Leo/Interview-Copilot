# Interview Copilot

An experimental desktop interview-assistance project built around a customized Electron application and OpenAI's Sign in with ChatGPT DevKit.

## Repository structure

- `interview-copilot/` — Initial Electron project scaffold.
- `OpenCluely/` — Main customized Electron application.
- `sign-in-with-chatgpt-devkit/` — OpenAI Sign in with ChatGPT SDK and examples.

## Main architecture

The customized application uses Electron, with separate main and renderer processes. Its AI integration uses the local Sign in with ChatGPT SDK package.

The SDK dependency is referenced locally:

`@siwc/local: file:../sign-in-with-chatgpt-devkit/packages/local`

Keep the three directories in their current sibling arrangement.

## Getting started

Read `HANDOVER.md` before modifying the application. For the complete engineering record, start at [`docs/00-DOCUMENTATION-INDEX.md`](docs/00-DOCUMENTATION-INDEX.md), which links project history, architecture, ChatGPT integration, Whisper diagnostics, competitor research, known issues, testing status, and roadmap. The seven Phase 3 Hopper reports and detailed implementation audits remain under `OpenCluely/docs/`.

The application and SDK have separate dependency installations. Follow their respective package instructions.

## Important

This is an experimental development project, not a production-ready application. Authentication, audio capture, transcription, streaming, and interview workflows require end-to-end testing.

Preserve the individual project license and third-party notices. The repository does not imply that every component has the same license.
