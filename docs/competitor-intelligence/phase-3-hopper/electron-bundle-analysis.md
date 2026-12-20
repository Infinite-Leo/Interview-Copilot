# Electron Bundle Analysis

## Result

The ASAR-level investigation was incomplete. Initial package analysis reported integrity mismatches for these files:

| Product | Reported mismatch |
|---|---|
| Cluely | `@oxc-parser/binding-darwin-arm64/parser.darwin-arm64.node` |
| ParakeetAI | `dist/main/parakeetai-native.darwin-arm64.node` |

A record-and-continue analysis was attempted but returned no usable result. No conclusion about the cause of the mismatches is made here.

## Findings that remain unavailable

Because the bundle analysis did not produce usable evidence, this investigation does not claim verified findings about:

- Main-process structure.
- Renderer or preload files.
- IPC channels.
- AI-provider integration or network request flow.
- Persistence.
- Session lifecycle.

The main executable's Electron startup labels do not fill this gap. Nor should an `app.asar` archive be treated as a Mach-O executable. Native-module findings are documented separately and do not establish their JavaScript call sites.

## Follow-up boundary

Resolving the bundle integrity issue and inspecting bundle contents would be a separate analysis step. Until usable bundle evidence is available, application-level architecture and feature flow remain unknown.
