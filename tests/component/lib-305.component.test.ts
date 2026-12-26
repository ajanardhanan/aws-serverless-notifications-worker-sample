import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLIB305Policy } from '../../src/index.ts';

describe('aws-serverless-notifications-worker-sample — LIB-305 (src/index.ts)', () => {
  it('R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId', () => {
    assert.throws(() => evaluateLIB305Policy({ correlationId: '' }), /correlationId/i);
  });

  it('R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage', () => {
    const res = evaluateLIB305Policy({
      correlationId: 'corr-lib-305-01',
      sandboxId: 'lib-305',
      overdueDays: 3,
    });
    assert.equal(res.ok, true);
    assert.equal(res.assessedFineCents, 1500);
    assert.equal(res.suspendMember, true);
    assert.equal(res.propagatedHeaders.baggage, 'sandbox-id=lib-305');
  });

  it('R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header', () => {
    const res = evaluateLIB305Policy({
      correlationId: 'corr-lib-305-base',
      overdueDays: 1,
    });
    assert.equal(res.ok, true);
    assert.equal(res.sandboxId, 'baseline');
    assert.deepEqual(res.propagatedHeaders, {});
  });

  it('R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata', () => {
    const res = evaluateLIB305Policy({
      correlationId: 'corr-lib-305-dmg',
      sandboxId: 'lib-305',
      damaged: true,
    });
    assert.equal(res.quarantineBook, true);
    assert.equal(res.action, 'QUARANTINE_AND_NOTIFY');
    assert.equal(res.epicKey, 'LIB-305');
    assert.equal(res.repo, 'aws-serverless-notifications-worker-sample');
  });
});
