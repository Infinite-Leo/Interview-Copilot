# Cluely (New) Reverse-Engineering Record

## Purpose and boundary
The investigation studied the installed Cluely desktop app at product/architecture level to inform an independent interview-practice app. It was not proprietary source recovery. No credentials, cookies, private user data or undocumented endpoints were targeted.

## Target
Recorded local audit: `Cluely (New).app`, version `2.1.47`, path `/Applications/Cluely (New).app`, bundle ID `com.cluely.app.april22`, Electron runtime, `app.asar`, manifest entry `dist-electron/main.js`. See [cluely-audit.md](../OpenCluely/docs/competitor-intelligence/cluely-audit.md).

## Repository distinction
The public `cluely/cluely-cli` project is a separate Go CLI, not the commercial Cluely desktop source. No public desktop source repository was identified.

## Seven Phase 3 Hopper reports
All seven reports are committed under [phase-3-hopper](../OpenCluely/docs/competitor-intelligence/phase-3-hopper/):
1. `hopper-environment.md`
2. `electron-bundle-analysis.md`
3. `cluely-binary-analysis.md`
4. `native-framework-inventory.md`
5. `parakeetai-binary-analysis.md`
6. `evidence-index.md`
7. `phase-3-findings.md`

Start with the evidence index. Further reports: [architecture findings](../OpenCluely/docs/competitor-intelligence/architecture-findings.md), [feature comparison](../OpenCluely/docs/competitor-intelligence/feature-comparison.md), [ParakeetAI audit](../OpenCluely/docs/competitor-intelligence/parakit-audit.md), [implementation roadmap](../OpenCluely/docs/competitor-intelligence/implementation-roadmap.md).

## Method and limits
Recorded work includes app-bundle identification, Electron packaging/manifest inspection, static architecture inventory and Hopper-assisted binary investigation. The later architecture audit was read-only; it did not launch the competitor app, sign in, conduct meetings or inspect live network traffic. App support/profile data were not opened for credential, cookie, database or conversation extraction. An application integrity mismatch was recorded as a blocker to deeper reconstruction. No proprietary desktop source was recovered.

Treat static analysis as static evidence, not runtime verification. Do not reproduce covert interview assistance, hidden recording, screen-share concealment or proctoring evasion.
