#!/usr/bin/env node
/**
 * ClawScan — AI Agent Security Scanner
 * CLI entrypoint for detecting unauthorized AI agents
 */

import { hostname } from 'os';
import { writeFileSync } from 'fs';
import { ScanReport, ScanResult, RiskLevel } from './scanners/types.js';

interface CliArgs {
  command: string;
  json: boolean;
  output?: string;
}

/**
 * Parse CLI arguments
 */
function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = {
    command: '',
    json: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--json') {
      result.json = true;
    } else if (arg === '--output') {
      result.output = args[++i];
    } else if (!arg.startsWith('--')) {
      result.command = arg;
    }
  }

  return result;
}

/**
 * Execute all available scanners
 * NOTE: Scanners will be added by other agents - for now return empty results
 */
async function runScanners(): Promise<ScanResult[]> {
  // Placeholder - actual scanners will be imported and executed here
  // Example structure for when scanners are added:
  // import { scanProcesses } from './scanners/process.js';
  // import { scanPorts } from './scanners/port.js';
  // return await Promise.all([scanProcesses(), scanPorts(), ...]);

  return [];
}

/**
 * Aggregate scan results into a report with summary
 */
function createReport(results: ScanResult[]): ScanReport {
  const summary = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    total: 0,
  };

  // Count findings by risk level
  for (const result of results) {
    for (const finding of result.findings) {
      summary.total++;

      switch (finding.risk) {
        case RiskLevel.CRITICAL:
          summary.critical++;
          break;
        case RiskLevel.HIGH:
          summary.high++;
          break;
        case RiskLevel.MEDIUM:
          summary.medium++;
          break;
        case RiskLevel.LOW:
          summary.low++;
          break;
      }
    }
  }

  return {
    timestamp: new Date().toISOString(),
    hostname: hostname(),
    results,
    summary,
  };
}

/**
 * Output report in terminal format (color-coded)
 */
function outputTerminal(report: ScanReport): void {
  // ANSI color codes
  const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    green: '\x1b[32m',
    bold: '\x1b[1m',
  };

  console.log(`${colors.bold}${colors.cyan}ClawScan Security Report${colors.reset}`);
  console.log(`Timestamp: ${report.timestamp}`);
  console.log(`Hostname: ${report.hostname}`);
  console.log();

  // Summary
  console.log(`${colors.bold}Summary:${colors.reset}`);
  console.log(`  ${colors.red}Critical: ${report.summary.critical}${colors.reset}`);
  console.log(`  ${colors.yellow}High: ${report.summary.high}${colors.reset}`);
  console.log(`  Medium: ${report.summary.medium}`);
  console.log(`  Low: ${report.summary.low}`);
  console.log(`  ${colors.bold}Total: ${report.summary.total}${colors.reset}`);
  console.log();

  // Scanner results
  if (report.results.length === 0) {
    console.log(`${colors.green}No scanners executed yet.${colors.reset}`);
    return;
  }

  for (const result of report.results) {
    console.log(`${colors.bold}[${result.scanner}]${colors.reset} (${result.durationMs}ms)`);

    if (result.findings.length === 0) {
      console.log(`  ${colors.green}✓ No issues found${colors.reset}`);
    } else {
      for (const finding of result.findings) {
        const riskColor = finding.risk === RiskLevel.CRITICAL ? colors.red :
                         finding.risk === RiskLevel.HIGH ? colors.yellow :
                         colors.reset;

        console.log(`  ${riskColor}[${finding.risk}]${colors.reset} ${finding.title}`);
        console.log(`    ${finding.detail}`);
        console.log(`    Remediation: ${finding.remediation}`);
      }
    }
    console.log();
  }
}

/**
 * Output report in JSON format
 */
function outputJson(report: ScanReport, outputFile?: string): void {
  const json = JSON.stringify(report, null, 2);

  if (outputFile) {
    writeFileSync(outputFile, json, 'utf-8');
    console.log(`Report written to ${outputFile}`);
  } else {
    console.log(json);
  }
}

/**
 * Main CLI entry point
 */
async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.command !== 'scan') {
    console.error('Usage: clawscan scan [--json] [--output <file>]');
    process.exit(1);
  }

  try {
    // Run all scanners
    const results = await runScanners();

    // Create report
    const report = createReport(results);

    // Output report
    if (args.json) {
      outputJson(report, args.output);
    } else {
      if (args.output) {
        console.error('Error: --output requires --json flag');
        process.exit(1);
      }
      outputTerminal(report);
    }

    // Exit with error code if critical findings present
    process.exit(report.summary.critical > 0 ? 1 : 0);
  } catch (error) {
    console.error('Error during scan:', error);
    process.exit(1);
  }
}

// Run CLI
main();
