/**
 * Risk levels for findings
 */
export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/**
 * A single security finding
 */
export interface Finding {
  /** Type of finding (e.g., "process", "port", "docker", "file") */
  type: string;
  /** Risk level assessment */
  risk: RiskLevel;
  /** Human-readable description of the finding */
  description: string;
  /** Additional metadata about the finding */
  details?: Record<string, unknown>;
}

/**
 * Result from a scanner module
 */
export interface ScanResult {
  /** Scanner name */
  scanner: string;
  /** List of findings discovered */
  findings: Finding[];
  /** Optional error message if scan failed */
  error?: string;
}
