# Interview Copilot

An experimental desktop interview-practice and assistance project built around a customized Electron application and OpenAI's Sign in with ChatGPT DevKit.

## Repository structure
- `interview-copilot/` — initial Electron scaffold.
- `OpenCluely/` — main customized Electron application.
- `sign-in-with-chatgpt-devkit/` — imported Sign in with ChatGPT DevKit.
- `docs/` — consolidated engineering handover and technical documentation.

## Documentation
Start with the **[documentation index](docs/00-DOCUMENTATION-INDEX.md)**. It links the project history, architecture, OpenCluely analysis, Cluely research, ChatGPT integration, Whisper investigation, feature comparison, known issues, testing status and roadmap.

The detailed original research remains under `OpenCluely/docs/`, including the seven Phase 3 Hopper reports and product implementation audit.

## Main architecture
The customized application uses Electron main/renderer processes. Its AI integration uses the local Sign in with ChatGPT SDK package. The dependency is referenced as:

`@siwc/local: file:../sign-in-with-chatgpt-devkit/packages/local`

Keep the three directories in their current sibling arrangement unless the dependency strategy is updated.

## Getting started
Read [HANDOVER.md](HANDOVER.md) and the [documentation index](docs/00-DOCUMENTATION-INDEX.md) before modifying the application. Install dependencies separately according to each project's package instructions.

## Status and limitations
This is experimental software, not a production-ready application. Authentication, audio capture, transcription, streaming and interview workflows require end-to-end verification. Renderer microphone capture does not itself provide meeting/system audio or speaker separation. Do not interpret OCR as image understanding.

## Licensing
Preserve each component's license and third-party notices. The combined repository does not imply that every component has the same license. In particular, review the DevKit's Noncommercial License v1.0 before commercial use or redistribution.
