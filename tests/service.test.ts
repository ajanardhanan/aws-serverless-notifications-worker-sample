import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createNotificationsWorkerProcessor, type NotificationReceipt } from '../src/index.ts';

describe('notifications-worker standalone idempotency', () => {
  it('deduplicates repeated events and tags sandbox DynamoDB keys', async () => {
    const store = new Map<string, NotificationReceipt>();
    const processor = createNotificationsWorkerProcessor({
      version: 'baseline',
      saveReceipt: (r) => {
        if (store.has(r.eventId)) return false;
        store.set(r.eventId, r);
        return true;
      },
    });

    const msg = {
      body: { eventId: 'evt-dup-1', eventType: 'FineAssessed', loanId: 'l1', memberId: 'm1', amountCents: 1500, memberStatus: 'SUSPENDED' },
      messageAttributes: { sandbox_id: { DataType: 'String', StringValue: 'pr-42' } },
    };

    const first = await processor(msg);
    const second = await processor(msg);
    assert.equal(first.status, 'SENT');
    assert.equal(first.receipt?.dynamoPk, 'TEST#pr-42#evt-dup-1');
    assert.equal(second.status, 'DUPLICATE');
  });
});
