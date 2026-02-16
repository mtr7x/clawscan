import { createConnection, Socket } from 'node:net';
import { execSync } from 'node:child_process';
import { Finding, ScanResult } from './types.js';

/**
 * Ports to check for AI agent services
 */
const PORTS_TO_CHECK = [
  { port: 18789, description: 'OpenClaw default port' },
  { port: 3000, description: 'Common agent UI port' },
  { port: 8080, description: 'Common agent UI port' },
  { port: 8888, description: 'Common agent UI port (Jupyter-style)' },
];

/**
 * Check if a port is open on localhost
 */
function checkPort(port: number, timeout = 1000): Promise<boolean> {
  return new Promise((resolve) => {
    const socket: Socket = createConnection({ port, host: 'localhost' });

    const timer = setTimeout(() => {
      socket.destroy();
      resolve(false);
    }, timeout);

    socket.on('connect', () => {
      clearTimeout(timer);
      socket.destroy();
      resolve(true);
    });

    socket.on('error', () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
}

/**
 * Get binding information for a port using lsof or netstat
 */
function getPortBinding(port: number): string | null {
  try {
    // Try lsof first (macOS/Linux)
    try {
      const lsofOutput = execSync(`lsof -i :${port} -P -n`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'ignore'],
      });

      // Parse lsof output to find binding address
      const lines = lsofOutput.split('\n');
      for (const line of lines) {
        if (line.includes('LISTEN')) {
          // Extract the address from the line (format: *:port or IP:port)
          const match = line.match(/([*0-9.]+):(\d+)/);
          if (match) {
            const addr = match[1];
            // * means 0.0.0.0 (all interfaces)
            return addr === '*' ? '0.0.0.0' : addr;
          }
        }
      }
    } catch {
      // lsof failed, try netstat
    }

    // Try netstat as fallback (cross-platform)
    try {
      const netstatOutput = execSync(
        `netstat -an | grep LISTEN | grep ":${port}"`,
        {
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'ignore'],
        }
      );

      // Parse netstat output
      const lines = netstatOutput.split('\n');
      for (const line of lines) {
        // Look for address patterns
        const match = line.match(/([0-9.*]+):(\d+)/);
        if (match && match[2] === port.toString()) {
          const addr = match[1];
          // Handle various representations of all interfaces
          if (addr === '*' || addr === '0.0.0.0' || addr === '::') {
            return '0.0.0.0';
          }
          // Handle localhost representations
          if (addr === '127.0.0.1' || addr === '::1') {
            return '127.0.0.1';
          }
          return addr;
        }
      }
    } catch {
      // netstat also failed
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Scan ports for AI agent services
 */
export async function scanPorts(): Promise<ScanResult> {
  const findings: Finding[] = [];

  try {
    // Check each port
    for (const { port, description } of PORTS_TO_CHECK) {
      const isOpen = await checkPort(port);

      if (isOpen) {
        // Port is open, check binding
        const binding = getPortBinding(port);

        let risk: 'CRITICAL' | 'HIGH' = 'HIGH';
        let bindingDesc = 'unknown binding';

        if (binding === '0.0.0.0') {
          risk = 'CRITICAL';
          bindingDesc = 'bound to 0.0.0.0 (public)';
        } else if (binding === '127.0.0.1') {
          risk = 'HIGH';
          bindingDesc = 'bound to 127.0.0.1 (localhost only)';
        } else if (binding) {
          risk = 'HIGH';
          bindingDesc = `bound to ${binding}`;
        }

        findings.push({
          type: 'port',
          risk,
          description: `${description} detected on port ${port}`,
          details: {
            port,
            binding: binding || 'unknown',
            bindingDescription: bindingDesc,
            isPublic: binding === '0.0.0.0',
          },
        });
      }
    }

    return {
      scanner: 'port',
      findings,
    };
  } catch (error) {
    return {
      scanner: 'port',
      findings: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
