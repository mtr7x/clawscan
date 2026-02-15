/**
 * ClawScan Core Types
 * Shared type definitions used across all scanners and reports
 */

/**
 * Risk severity levels for findings
 */
export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

/**
 * A single security finding from a scanner
 */
export interface Finding {
  /** Name of the scanner that produced this finding */
  scanner: string;

  /** Short title describing the finding */
  title: string;

  /** Detailed description of what was found */
  detail: string;

  /** Risk severity level */
  risk: RiskLevel;

  /** Recommended remediation action */
  remediation: string;
}

/**
 * Results from a single scanner execution
 */
export interface ScanResult {
  /** Name of the scanner */
  scanner: string;

  /** All findings discovered by this scanner */
  findings: Finding[];

  /** Time taken to execute scanner in milliseconds */
  durationMs: number;
}

/**
 * Complete scan report aggregating all scanner results
 */
export interface ScanReport {
  /** ISO timestamp when scan was executed */
  timestamp: string;

  /** Hostname where scan was run */
  hostname: string;

  /** Results from all executed scanners */
  results: ScanResult[];

  /** Aggregated summary of findings by risk level */
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    total: number;
  };
}
