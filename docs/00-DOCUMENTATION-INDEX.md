# Interview Copilot — Documentation Index

This directory is the entry point for the engineering handover. It connects project history, implementation, competitor research, diagnostics, and remaining work.

## Read in this order

1. [Project history](01-PROJECT-HISTORY.md)
2. [Architecture](02-ARCHITECTURE.md)
3. [OpenCluely analysis](03-OPENCLUELY-ANALYSIS.md)
4. [Cluely reverse-engineering record](04-CLUELY-REVERSE-ENGINEERING.md)
5. [ChatGPT authentication integration](05-CHATGPT-AUTH-INTEGRATION.md)
6. [Whisper investigation](06-WHISPER-INVESTIGATION.md)
7. [Feature comparison](07-FEATURE-COMPARISON.md)
8. [Known issues](08-KNOWN-ISSUES.md)
9. [Testing status](09-TESTING-STATUS.md)
10. [Development roadmap](10-DEVELOPMENT-ROADMAP.md)

## Existing detailed research

The original research is preserved under `OpenCluely/docs/`:
- [Competitor intelligence](../OpenCluely/docs/competitor-intelligence/)
- [Cluely audit](../OpenCluely/docs/competitor-intelligence/cluely-audit.md)
- [Architecture findings](../OpenCluely/docs/competitor-intelligence/architecture-findings.md)
- [Feature comparison](../OpenCluely/docs/competitor-intelligence/feature-comparison.md)
- [Implementation roadmap](../OpenCluely/docs/competitor-intelligence/implementation-roadmap.md)
- [ParakeetAI audit](../OpenCluely/docs/competitor-intelligence/parakit-audit.md)
- [Seven Phase 3 Hopper reports](../OpenCluely/docs/competitor-intelligence/phase-3-hopper/)
- [V1 feature audit](../OpenCluely/docs/feature-audit-v1.md)
- [Product implementation audit](../OpenCluely/docs/product-implementation/implementation-audit.md)

## Repository map

- `OpenCluely/`: customized Electron application and inherited history.
- `sign-in-with-chatgpt-devkit/`: imported Sign in with ChatGPT DevKit.
- `interview-copilot/`: early experimental scaffold, not the primary app.

## Evidence labels

Source inspection, documented claim, user-observed, experiment, mocked test, and unverified are distinct evidence classes. Source presence and mocked tests do not establish live integration success.

## Limits

No proprietary Cluely desktop source was recovered. No complete live interview, live OAuth, production packaging, or cross-platform audio test is claimed. Missing original logs are not fabricated.
