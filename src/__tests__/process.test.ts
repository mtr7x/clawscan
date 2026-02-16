import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { scanProcesses } from '../scanners/process.js';

/**
 * Integration tests for process scanner
 * These tests run the actual scanner on the live system
 */

test('process scanner returns valid ScanResult', () => {
  const result = scanProcesses();

  // Verify result structure
  assert.equal(result.scanner, 'process');
  assert.ok(Array.isArray(result.findings), 'findings should be an array');

  // Verify each finding has required fields
  for (const finding of result.findings) {
    assert.ok(finding.type, 'finding should have type');
    assert.ok(finding.risk, 'finding should have risk');
    assert.ok(finding.description, 'finding should have description');
    assert.ok(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(finding.risk), 'risk should be valid');
  }
});

test('process scanner handles system without agent processes', () => {
  // This test verifies the scanner runs without errors even if no agents are found
  const result = scanProcesses();

  assert.equal(result.scanner, 'process');
  assert.ok(Array.isArray(result.findings), 'findings should be an array');
  // We can't assert the exact count since we don't know what's running on the system
  assert.equal(result.error, undefined, 'should not have errors');
});

test('process scanner finding structure is correct', () => {
  const result = scanProcesses();

  if (result.findings.length > 0) {
    const finding = result.findings[0];

    // Verify finding type
    assert.equal(finding.type, 'process');

    // Verify risk is valid
    assert.ok(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(finding.risk));

    // Verify description exists
    assert.ok(finding.description);

    // If details exist, verify structure
    if (finding.details) {
      assert.ok(typeof finding.details === 'object');
    }
  }
});

test('process scanner risk assessment logic', () => {
  // This test verifies the scanner's risk assessment makes sense
  const result = scanProcesses();

  for (const finding of result.findings) {
    // Verify CRITICAL findings have network flags
    if (finding.risk === 'CRITICAL' && finding.details?.hasNetworkFlags !== undefined) {
      assert.equal(finding.details.hasNetworkFlags, true,
        'CRITICAL findings should have network flags');
    }

    // Verify finding has required details
    assert.ok(finding.details?.pattern, 'finding should have pattern in details');
    assert.ok(finding.details?.pid, 'finding should have pid in details');
    assert.ok(finding.details?.user, 'finding should have user in details');
  }
});
