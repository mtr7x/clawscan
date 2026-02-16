import { execSync } from 'node:child_process';
import { Finding, ScanResult } from './types.js';

/**
 * Known AI agent process patterns to detect
 */
const AGENT_PATTERNS = [
  'openclaw',
  'moltbot',
  'clawdbot',
  'claw-agent',
  'openhands',
  'autogpt',
  'crewai',
];

/**
 * Network-facing flags that indicate elevated risk
 */
const NETWORK_FLAGS = [
  '--host',
  '--port',
  '--listen',
  '--bind',
  '--server',
  '-p',
  '-H',
];

/**
 * Check if a process command line contains network-facing flags
 */
function hasNetworkFlags(commandLine: string): boolean {
  const lowerCmd = commandLine.toLowerCase();
  return NETWORK_FLAGS.some(flag => lowerCmd.includes(flag));
}

/**
 * Scan running processes for AI agent patterns
 */
export function scanProcesses(): ScanResult {
  const findings: Finding[] = [];

  try {
    // Run ps aux to get all processes
    const psOutput = execSync('ps aux', { encoding: 'utf-8' });
    const lines = psOutput.split('\n');

    // Skip header line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // Check if line matches any agent pattern
      const lowerLine = line.toLowerCase();
      const matchedPattern = AGENT_PATTERNS.find(pattern =>
        lowerLine.includes(pattern)
      );

      if (matchedPattern) {
        // Parse process details
        const parts = line.trim().split(/\s+/);
        const user = parts[0] || 'unknown';
        const pid = parts[1] || 'unknown';
        const command = parts.slice(10).join(' ') || line;

        // Determine risk level based on network flags
        const risk = hasNetworkFlags(command) ? 'CRITICAL' : 'HIGH';

        findings.push({
          type: 'process',
          risk,
          description: `AI agent process detected: ${matchedPattern}`,
          details: {
            pattern: matchedPattern,
            user,
            pid,
            command,
            hasNetworkFlags: hasNetworkFlags(command),
          },
        });
      }
    }

    return {
      scanner: 'process',
      findings,
    };
  } catch (error) {
    return {
      scanner: 'process',
      findings: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
