# Task: Core Types + CLI Entrypoint

## What to build
1. **`src/scanners/types.ts`** — shared types used by all scanners:
   - `RiskLevel`: enum with CRITICAL, HIGH, MEDIUM, LOW
   - `Finding`: { scanner: string, title: string, detail: string, risk: RiskLevel, remediation: string }
   - `ScanResult`: { scanner: string, findings: Finding[], durationMs: number }
   - `ScanReport`: { timestamp: string, hostname: string, results: ScanResult[], summary: { critical: number, high: number, medium: number, low: number, total: number } }

2. **`src/index.ts`** — CLI entrypoint:
   - Parse args: `clawscan scan [--json] [--output <file>]`
   - Import and run all available scanners in sequence
   - Aggregate results into a ScanReport
   - Output via terminal reporter (default) or JSON reporter (if --json)
   - Exit code: 1 if any CRITICAL findings, 0 otherwise

3. **`src/__tests__/types.test.ts`** — test that types work correctly (create sample Finding, ScanResult, verify structure)

## Acceptance criteria
- `npm run build` succeeds
- `npm test` passes
- Running `node dist/index.js scan` executes without error (even if no scanners find anything)
- `--json` flag produces valid JSON output
- Create `.done` when complete
