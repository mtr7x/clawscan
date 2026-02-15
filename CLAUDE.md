# ClawScan — AI Agent Security Scanner

## What This Is
CLI tool that detects, inventories, and risk-assesses unauthorized AI agents (OpenClaw, etc.) running in enterprise environments.

## Tech Stack
- TypeScript + Node.js (compiled to JS via tsc)
- Zero external runtime dependencies (Node built-ins only)
- `node --test` for testing (Node.js built-in test runner)

## Project Structure
```
src/
├── index.ts              # CLI entrypoint (arg parsing, command dispatch)
├── scanners/
│   ├── process.ts        # Process scan (ps aux pattern matching)
│   ├── port.ts           # Port 18789 scan + binding check
│   ├── docker.ts         # Docker container scan
│   ├── filesystem.ts     # Config file + credential scan
│   └── types.ts          # Shared types (Finding, RiskLevel, ScanResult)
├── report/
│   ├── terminal.ts       # Color-coded terminal output
│   └── json.ts           # JSON report output
└── __tests__/
    ├── process.test.ts   # Tests for process scanner
    ├── port.test.ts      # Tests for port scanner
    ├── filesystem.test.ts# Tests for filesystem scanner
    └── report.test.ts    # Tests for report formatters
```

## Build & Test
```bash
npm install
npm run build    # tsc
npm test         # node --test dist/**/*.test.js
npm run lint     # tsc --noEmit
```

## Rules for Agents
- Work ONLY in your worktree
- Make small, atomic commits
- Write or update tests for every change
- Create `.done` file when your task is complete
- Use ONLY Node.js built-in modules (child_process, fs, net, os, path)
- All scanner functions must return `ScanResult` type
- Risk levels: CRITICAL, HIGH, MEDIUM, LOW
