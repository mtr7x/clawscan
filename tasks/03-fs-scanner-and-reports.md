# Task: Filesystem Scanner + Report Formatters

## What to build
1. **`src/scanners/filesystem.ts`** — detect AI agent config files and credentials:
   - Search common locations (~/, /tmp, ./) for:
     - Config files: .openclaw, .clawdbot, .moltbot, openclaw.config.yaml, .env
     - Credential patterns in found files: sk-, xoxb-, xapp-, OPENAI_API_KEY, ANTHROPIC_API_KEY
   - Risk levels:
     - CRITICAL: plaintext API keys found in config files
     - HIGH: config files found with insecure settings
     - MEDIUM: config files found with default settings
   - Return ScanResult

2. **`src/report/terminal.ts`** — color-coded terminal output:
   - Print banner: "ClawScan v0.1.0 — AI Agent Security Scanner"
   - For each scanner result, print findings with color:
     - CRITICAL: red, HIGH: yellow, MEDIUM: cyan, LOW: white
   - Print summary table at end: total findings by risk level
   - Use ANSI escape codes (no dependencies)

3. **`src/report/json.ts`** — JSON report output:
   - Take ScanReport, output as formatted JSON
   - Optionally write to file (if --output specified)

4. **`src/__tests__/filesystem.test.ts`** — test with temp directory containing mock config files
5. **`src/__tests__/report.test.ts`** — test terminal and JSON formatters produce correct output

## Dependencies
- Uses types from `src/scanners/types.ts` (created by Agent 1)
- If types.ts doesn't exist yet, create a minimal version

## Acceptance criteria
- `npm run build` succeeds
- `npm test` passes
- Filesystem scanner correctly finds config files and credentials
- Terminal report shows colored output with summary
- JSON report produces valid, parseable JSON
- Create `.done` when complete
