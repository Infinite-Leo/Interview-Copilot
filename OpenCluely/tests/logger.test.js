const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');
const { mkdtempSync, rmSync } = require('node:fs');

const originalHome = process.env.HOME;
const originalUptime = process.uptime;
const testHome = mkdtempSync(path.join(os.tmpdir(), 'opencluely-logger-test-'));
process.env.HOME = testHome;
process.uptime = undefined;

const logger = require('../src/core/logger');
process.uptime = originalUptime;

after(() => {
  logger.logger.close();
  if (originalHome === undefined) delete process.env.HOME;
  else process.env.HOME = originalHome;
  rmSync(testHome, { recursive: true, force: true });
});

test('system metrics use a zero uptime fallback when process.uptime is unavailable', () => {
  const uptime = process.uptime;
  process.uptime = undefined;
  try {
    assert.equal(logger.getSystemMetrics().uptime, 0);
  } finally {
    process.uptime = uptime;
  }
});
