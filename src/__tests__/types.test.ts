/**
 * Tests for core types
 * Verifies that type structures work correctly
 */

import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { RiskLevel, Finding, ScanResult, ScanReport } from '../scanners/types.js';

describe('Core Types', () => {
  describe('RiskLevel enum', () => {
    it('should have all required risk levels', () => {
      assert.equal(RiskLevel.CRITICAL, 'CRITICAL');
      assert.equal(RiskLevel.HIGH, 'HIGH');
      assert.equal(RiskLevel.MEDIUM, 'MEDIUM');
      assert.equal(RiskLevel.LOW, 'LOW');
    });
  });

  describe('Finding type', () => {
    it('should create valid finding object', () => {
      const finding: Finding = {
        scanner: 'test-scanner',
        title: 'Test Finding',
        detail: 'This is a test finding',
        risk: RiskLevel.HIGH,
        remediation: 'Fix the issue',
      };

      assert.equal(finding.scanner, 'test-scanner');
      assert.equal(finding.title, 'Test Finding');
      assert.equal(finding.detail, 'This is a test finding');
      assert.equal(finding.risk, RiskLevel.HIGH);
      assert.equal(finding.remediation, 'Fix the issue');
    });

    it('should support all risk levels', () => {
      const criticalFinding: Finding = {
        scanner: 'test',
        title: 'Critical Issue',
        detail: 'Detail',
        risk: RiskLevel.CRITICAL,
        remediation: 'Fix now',
      };

      const lowFinding: Finding = {
        scanner: 'test',
        title: 'Low Issue',
        detail: 'Detail',
        risk: RiskLevel.LOW,
        remediation: 'Fix later',
      };

      assert.equal(criticalFinding.risk, RiskLevel.CRITICAL);
      assert.equal(lowFinding.risk, RiskLevel.LOW);
    });
  });

  describe('ScanResult type', () => {
    it('should create valid scan result with findings', () => {
      const findings: Finding[] = [
        {
          scanner: 'process-scanner',
          title: 'Suspicious Process',
          detail: 'Found suspicious process',
          risk: RiskLevel.HIGH,
          remediation: 'Terminate process',
        },
      ];

      const result: ScanResult = {
        scanner: 'process-scanner',
        findings,
        durationMs: 150,
      };

      assert.equal(result.scanner, 'process-scanner');
      assert.equal(result.findings.length, 1);
      assert.equal(result.findings[0].title, 'Suspicious Process');
      assert.equal(result.durationMs, 150);
    });

    it('should support empty findings array', () => {
      const result: ScanResult = {
        scanner: 'clean-scanner',
        findings: [],
        durationMs: 50,
      };

      assert.equal(result.findings.length, 0);
    });
  });

  describe('ScanReport type', () => {
    it('should create valid scan report', () => {
      const timestamp = new Date().toISOString();
      const hostname = 'test-host';

      const results: ScanResult[] = [
        {
          scanner: 'scanner-1',
          findings: [
            {
              scanner: 'scanner-1',
              title: 'Finding 1',
              detail: 'Detail 1',
              risk: RiskLevel.CRITICAL,
              remediation: 'Fix 1',
            },
          ],
          durationMs: 100,
        },
        {
          scanner: 'scanner-2',
          findings: [
            {
              scanner: 'scanner-2',
              title: 'Finding 2',
              detail: 'Detail 2',
              risk: RiskLevel.HIGH,
              remediation: 'Fix 2',
            },
            {
              scanner: 'scanner-2',
              title: 'Finding 3',
              detail: 'Detail 3',
              risk: RiskLevel.LOW,
              remediation: 'Fix 3',
            },
          ],
          durationMs: 200,
        },
      ];

      const report: ScanReport = {
        timestamp,
        hostname,
        results,
        summary: {
          critical: 1,
          high: 1,
          medium: 0,
          low: 1,
          total: 3,
        },
      };

      assert.equal(report.timestamp, timestamp);
      assert.equal(report.hostname, hostname);
      assert.equal(report.results.length, 2);
      assert.equal(report.summary.critical, 1);
      assert.equal(report.summary.high, 1);
      assert.equal(report.summary.medium, 0);
      assert.equal(report.summary.low, 1);
      assert.equal(report.summary.total, 3);
    });

    it('should support empty report with no findings', () => {
      const report: ScanReport = {
        timestamp: new Date().toISOString(),
        hostname: 'test-host',
        results: [],
        summary: {
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          total: 0,
        },
      };

      assert.equal(report.results.length, 0);
      assert.equal(report.summary.total, 0);
    });
  });
});
