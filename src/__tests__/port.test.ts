import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createServer, Server } from 'node:net';

test('port scanner detects open ports', async () => {
  // Create a test server on port 18789
  const server: Server = createServer();

  await new Promise<void>((resolve, reject) => {
    server.listen(18789, '127.0.0.1', () => {
      resolve();
    });
    server.on('error', reject);
  });

  try {
    // Import and run port scanner
    const { scanPorts } = require('../scanners/port.js');
    const result = await scanPorts();

    // Verify scanner name
    assert.equal(result.scanner, 'port');

    // Should detect port 18789
    const port18789Finding = result.findings.find(
      (f: any) => f.details?.port === 18789
    );
    assert.ok(port18789Finding, 'Should detect port 18789');
    assert.equal(port18789Finding.type, 'port');

    // Risk should be at least HIGH (might be CRITICAL depending on binding detection)
    assert.ok(
      port18789Finding.risk === 'HIGH' || port18789Finding.risk === 'CRITICAL',
      'Risk should be HIGH or CRITICAL'
    );

    // Verify no error
    assert.equal(result.error, undefined, 'Should not have errors');
  } finally {
    // Clean up server
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  }
});

test('port scanner handles no open ports', async () => {
  const { scanPorts } = require('../scanners/port.js');

  // Run scan when no AI agent ports are open
  const result = await scanPorts();

  assert.equal(result.scanner, 'port');
  // Should have no findings (unless something is actually running on those ports)
  // We can't assert exact count since system might have services running
  assert.ok(Array.isArray(result.findings), 'Findings should be an array');
  assert.equal(result.error, undefined, 'Should not have errors');
});

test('port scanner checks multiple ports', async () => {
  // Create servers on multiple ports
  const server3000 = createServer();
  const server8080 = createServer();

  await Promise.all([
    new Promise<void>((resolve, reject) => {
      server3000.listen(3000, '127.0.0.1', () => resolve());
      server3000.on('error', reject);
    }),
    new Promise<void>((resolve, reject) => {
      server8080.listen(8080, '127.0.0.1', () => resolve());
      server8080.on('error', reject);
    }),
  ]);

  try {
    const { scanPorts } = require('../scanners/port.js');
    const result = await scanPorts();

    assert.equal(result.scanner, 'port');

    // Should detect both ports
    const port3000Finding = result.findings.find(
      (f: any) => f.details?.port === 3000
    );
    const port8080Finding = result.findings.find(
      (f: any) => f.details?.port === 8080
    );

    assert.ok(port3000Finding, 'Should detect port 3000');
    assert.ok(port8080Finding, 'Should detect port 8080');
  } finally {
    // Clean up servers
    await Promise.all([
      new Promise<void>((resolve) => server3000.close(() => resolve())),
      new Promise<void>((resolve) => server8080.close(() => resolve())),
    ]);
  }
});

test('port scanner identifies public vs localhost binding', async () => {
  // Create server bound to 0.0.0.0 (all interfaces)
  const publicServer = createServer();

  try {
    await new Promise<void>((resolve, reject) => {
      publicServer.listen(18789, '0.0.0.0', () => resolve());
      publicServer.on('error', reject);
    });

    const { scanPorts } = require('../scanners/port.js');
    const result = await scanPorts();

    const finding = result.findings.find(
      (f: any) => f.details?.port === 18789
    );

    if (finding) {
      // If binding detection worked, should be CRITICAL for 0.0.0.0
      // Note: binding detection might not work in all environments
      assert.ok(finding.risk === 'CRITICAL' || finding.risk === 'HIGH');

      if (finding.details?.binding === '0.0.0.0') {
        assert.equal(finding.risk, 'CRITICAL', 'Public binding should be CRITICAL');
        assert.equal(finding.details.isPublic, true);
      }
    }
  } finally {
    await new Promise<void>((resolve) => {
      publicServer.close(() => resolve());
    });
  }
});

test('port scanner includes descriptions for known ports', async () => {
  const server = createServer();

  await new Promise<void>((resolve, reject) => {
    server.listen(18789, '127.0.0.1', () => resolve());
    server.on('error', reject);
  });

  try {
    const { scanPorts } = require('../scanners/port.js');
    const result = await scanPorts();

    const finding = result.findings.find(
      (f: any) => f.details?.port === 18789
    );

    if (finding) {
      assert.ok(finding.description, 'Should have a description');
      assert.ok(
        finding.description.includes('OpenClaw') || finding.description.includes('18789'),
        'Description should mention OpenClaw or port number'
      );
    }
  } finally {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  }
});
