# Hopper Environment

**Investigation scope:** Static analysis of five ARM64 Mach-O files supplied from Cluely and ParakeetAI. No competitor application was launched for runtime testing.

## Tool and execution

- Hopper Disassembler was installed at `/Users/anubhabdas/Applications/Hopper Disassembler.app`.
- Reported version: **6.7.0-demo**, build **42.6320128**.
- Hopper's GUI was genuinely launched and used to load and analyze five ARM64 Mach-O files.
- A command-line wrapper existed, but `hopper --help` failed because Hopper could not be located through Spotlight. No successful command-line analysis is claimed.
- Hopper Python support loaded and its command field was visible. No Python script was executed.

## Analyzed files

1. Cluely main executable.
2. Cluely `window-animations.node`.
3. Cluely `audiotee`.
4. ParakeetAI main executable.
5. ParakeetAI `parakeetai-native.darwin-arm64.node`.

## Evidence preservation

No Hopper project files or screenshots were saved. The observations in this report set are therefore transcribed from the supplied investigation findings; they are not accompanied here by native Hopper project artifacts or screenshots. No unsupported addresses, symbols, or screenshot evidence are added.

## Limits

The work establishes static observations only. Neither app was launched, and imported symbols, strings, frameworks, or disassembly references do not establish runtime behavior. The ASAR-level investigation was incomplete; see [Electron Bundle Analysis](electron-bundle-analysis.md).
