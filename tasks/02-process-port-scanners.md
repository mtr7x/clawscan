# Task: Process Scanner + Port Scanner

## What to build
1. **`src/scanners/process.ts`** — detect AI agent processes:
   - Run `ps aux` via child_process.execSync
   - Pattern match against: openclaw, moltbot, clawdbot, claw-agent, openhands, autogpt, crewai
   - For each match, create a Finding with:
     - CRITICAL risk if process has network-facing flags
     - HIGH risk otherwise
   - Return ScanResult

2. **`src/scanners/port.ts`** — detect port 18789 (default OpenClaw):
   - Use Node `net` module to check if port 18789 is open on localhost
   - If open, check binding: create a Finding with:
     - CRITICAL if bound to 0.0.0.0 (public)
     - HIGH if bound to 127.0.0.1 (local only)
   - Also check ports 3000, 8080, 8888 for common agent UIs
   - Return ScanResult

3. **`src/__tests__/process.test.ts`** — test with mocked ps output
4. **`src/__tests__/port.test.ts`** — test port checking logic

## Dependencies
- Uses types from `src/scanners/types.ts` (created by Agent 1)
- If types.ts doesn't exist yet, create a minimal version

## Acceptance criteria
- `npm run build` succeeds
- `npm test` passes
- Process scanner correctly identifies agent patterns
- Port scanner correctly checks port status
- Create `.done` when complete
