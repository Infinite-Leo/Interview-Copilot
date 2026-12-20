# Project History and Provenance

## Objective
Interview Copilot is an experimental desktop application for interview practice and assistance. The implementation began by customizing OpenCluely V1 (Electron) and replacing its Gemini-oriented provider path with account-based ChatGPT integration.

The owner reported successful ChatGPT sign-in and responses during development. This is historical user-observed evidence, not a current release-level certification of the complete live flow.

## Lineage
1. **Cluely (New) research:** The installed macOS app was identified as version 2.1.47, bundle ID `com.cluely.app.april22`, packaged with Electron and `app.asar`. No proprietary desktop source was recovered.
2. **OpenCluely V1:** The working app derives from the V1 Electron code line, branch `v1`. It is distinct from the separate upstream V2 Tauri/Rust/Svelte architecture.
3. **ChatGPT integration:** The Gemini API-key path was replaced with the local OpenAI Sign in with ChatGPT DevKit package. The wrapper is `OpenCluely/src/services/chatgpt-account.cjs`.
4. **Speech experiments:** The app includes microphone capture, Azure Speech and local Whisper paths. Python 3.15/PyTorch import failed in one environment; a disposable Python 3.14.4 environment later passed an isolated Whisper transcription test. Electron integration remains unverified.

## Combined repository
Public repository: https://github.com/Infinite-Leo/Interview-Copilot

- `OpenCluely/`: customized Electron app and imported history.
- `sign-in-with-chatgpt-devkit/`: DevKit source.
- `interview-copilot/`: early experimental scaffold, not the primary app.
- Root docs: overview and handover.

The public `cluely/cluely-cli` repository is a separate Go CLI, not the commercial Cluely desktop source.

## Recorded Git milestones
- `279e4c7` — initialize combined workspace.
- `299100e` — import OpenCluely subtree from `fdd3522af55cfdaae3b8fa0b00aeacb61a76c95b`.
- `09c1f6b` — import DevKit subtree from `0a36fefeb913055c8c7a1a29b63d82b96b2e841a`.
- `7e41202` — add root README and handover.
- Customized OpenCluely source commit recorded as `fdd3522`; preceding backup commit `7c1b20d`.

Verify hashes with `git log` before scripting against them. Original local backups were recorded at `~/Developer/OpenCluely-source-backup` and `~/Developer/sign-in-with-chatgpt-devkit-source-backup`; confirm they still exist on the original Mac.

## Licensing
The DevKit includes a Sign in with ChatGPT DevKit Noncommercial License v1.0. Third-party dependencies and other imported projects have their own notices. Do not assume the combined repository is uniformly permissively licensed or commercially redistributable. Review all applicable licenses, trademarks and brand guidelines before distribution.

## Explicit non-claims
No proprietary Cluely or ParakeetAI desktop source was recovered. No production release, full live interview workflow, verified system-audio capture, diarization, or clean-machine packaging certification is claimed.
