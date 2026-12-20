# Consolidated Feature Comparison

This is a navigation summary. The detailed matrix is [OpenCluely competitor feature comparison](../OpenCluely/docs/competitor-intelligence/feature-comparison.md); implementation status is in [product implementation audit](../OpenCluely/docs/product-implementation/implementation-audit.md). Competitor capabilities are public claims unless independently verified. Source presence does not prove runtime behavior.

| Capability | Current status | Evidence / next action |
|---|---|---|
| Electron desktop shell | Implemented | Inherited V1; clean install/package test needed. |
| ChatGPT sign-in | Implemented experimentally | Main-process wrapper exists; live OAuth lifecycle needed. |
| Model discovery/selection | In source, live-unverified | Verify account list and persistence. |
| Text response streaming | In source, live-unverified | Test real stream, latency, errors and cancellation. |
| Candidate context/profile | Partial | Preferences/context exist; no sourced knowledge store. |
| DSA/programming | Partial | Prompt assets exist; validate main-path composition and correctness. |
| HR/behavioral | Partial | STAR guidance exists; grounding and consistency untested. |
| System design | Partial | Text guidance; no diagram rendering/understanding. |
| Microphone | In source; runtime verification needed | Test permission, devices, lifecycle and quality. |
| Local Whisper | Code path exists; end-to-end unverified | Standalone diagnostic succeeded; Electron integration unproven. |
| Azure transcription | Code path exists | Configured live test needed. |
| System/meeting audio | Not established | No verified loopback source. |
| Speaker diarization | Missing/unverified | No separated channels or validated evaluation. |
| Screenshot/OCR | Partial | Capture/OCR path exists; display and accuracy tests needed. |
| Image understanding | Not supported by current text path | OCR is not visual reasoning. |
| Session history | Partial | Renderer history and main context may diverge. |
| Pause/stop | Partial | Static-source races documented. |
| Production packaging | Unverified | Sibling SDK and external speech tools complicate distribution. |
| Screen-share concealment | Out of scope | Maintain transparent user-controlled operation. |

Competitor sources: [Cluely audit](../OpenCluely/docs/competitor-intelligence/cluely-audit.md), [ParakeetAI audit](../OpenCluely/docs/competitor-intelligence/parakit-audit.md), [architecture findings](../OpenCluely/docs/competitor-intelligence/architecture-findings.md).
