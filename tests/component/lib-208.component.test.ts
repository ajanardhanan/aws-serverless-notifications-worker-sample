import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sendRecallExtensionNotification } from '../../src/index.ts';

describe('LIB-208 Recall & Extension Orchestration', () => {
  it('R-NOTIFICATIONS-01: Sends recall notice when status is RECALLED', () => {
    const notification = sendRecallExtensionNotification('member123', 'book456', 'RECALLED', 'Your book is recalled.');
    assert.strictEqual(notification.status, 'RECALLED');
    assert.strictEqual(notification.message, 'Your book is recalled.');
  });

  it('R-NOTIFICATIONS-02: Sends extension confirmation when status is EXTENDED', () => {
    const notification = sendRecallExtensionNotification('member123', 'book456', 'EXTENDED', 'Your book extension has been confirmed.');
    assert.strictEqual(notification.status, 'EXTENDED');
    assert.strictEqual(notification.message, 'Your book extension has been confirmed.');
  });

  it('R-NOTIFICATIONS-03: Logs each notification sent', () => {
    console.log = (message: string) => {
      assert.ok(message.startsWith('NOTIFICATION SENT:'));
    };
    sendRecallExtensionNotification('member123', 'book456', 'RECALLED', 'Your book is recalled.');
  });

  it('R-NOTIFICATIONS-04: Includes sentAt timestamp in the notification', () => {
    const notification = sendRecallExtensionNotification('member123', 'book456', 'RECALLED', 'Your book is recalled.');
    assert.ok(notification.sentAt);
  });
});
