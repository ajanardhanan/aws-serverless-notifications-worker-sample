import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRFC2026022Policy } from '../../src/index.ts';

describe('aws-serverless-notifications-worker-sample — RFC-2026-022 (src/index.ts)', () => {
  it('R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId', () => {
    assert.throws(() => evaluateRFC2026022Policy({ correlationId: '' }), /correlationId/i);
  });

  it('R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage', () => {
    const res = evaluateRFC2026022Policy({
      correlationId: 'corr-rfc-2026-022-01',
      sandboxId: 'rfc-2026-022',
      overdueDays: 3,
    });
    assert.equal(res.ok, true);
    assert.equal(res.assessedFineCents, 1500);
    assert.equal(res.suspendMember, true);
    assert.equal(res.propagatedHeaders.baggage, 'sandbox-id=rfc-2026-022');
  });

  it('R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header', () => {
    const res = evaluateRFC2026022Policy({
      correlationId: 'corr-rfc-2026-022-base',
      overdueDays: 1,
    });
    assert.equal(res.ok, true);
    assert.equal(res.sandboxId, 'baseline');
    assert.deepEqual(res.propagatedHeaders, {});
  });

  it('R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata', () => {
    const res = evaluateRFC2026022Policy({
      correlationId: 'corr-rfc-2026-022-dmg',
      sandboxId: 'rfc-2026-022',
      damaged: true,
    });
    assert.equal(res.quarantineBook, true);
    assert.equal(res.action, 'QUARANTINE_AND_NOTIFY');
    assert.equal(res.epicKey, 'RFC-2026-022');
    assert.equal(res.repo, 'aws-serverless-notifications-worker-sample');
  });
});
