import {
  resolveDynamoTarget,
  runWithSandboxContext,
  type SnsMessageAttributeValue,
} from '../../../drydock-platform/packages/routing-sdk/src/index.ts';

export interface NotificationReceipt {
  eventId: string;
  eventType: string;
  memberId: string;
  channel: 'EMAIL' | 'SMS';
  message: string;
  processedByVersion: string;
  sandboxId: string;
  dynamoTable: string;
  dynamoPk: string;
  sentAt: string;
}

export function createNotificationsWorkerProcessor(deps: {
  version: string;
  isolatedTables?: string[];
  saveReceipt: (receipt: NotificationReceipt) => boolean; // returns false if duplicate
}) {
  return async function processMessage(envelope: {
    body: Record<string, any>;
    messageAttributes?: Record<string, SnsMessageAttributeValue>;
  }): Promise<{ status: 'SENT' | 'DUPLICATE'; receipt?: NotificationReceipt }> {
    const sandboxId = envelope.messageAttributes?.['sandbox_id']?.StringValue;
    const evt = envelope.body;

    return runWithSandboxContext(
      { sandboxId, isolatedTables: deps.isolatedTables ?? [] },
      async () => {
        const eventId = String(evt.eventId);
        const ddb = resolveDynamoTarget('notification_receipts', eventId);

        const receipt: NotificationReceipt = {
          eventId,
          eventType: String(evt.eventType),
          memberId: String(evt.memberId ?? evt.disputedBy ?? 'unknown'),
          channel: evt.eventType === 'FineAssessed' ? 'SMS' : 'EMAIL',
          message:
            evt.eventType === 'FineAssessed'
              ? `Fine of $${(Number(evt.amountCents ?? 0) / 100).toFixed(2)} assessed on loan ${evt.loanId} (status: ${evt.memberStatus}).`
              : `Library event ${evt.eventType} recorded for loan ${evt.loanId ?? 'n/a'}.`,
          processedByVersion: deps.version,
          sandboxId: sandboxId ?? 'baseline',
          dynamoTable: ddb.tableName,
          dynamoPk: ddb.partitionKey,
          sentAt: new Date().toISOString(),
        };

        const inserted = deps.saveReceipt(receipt);
        return inserted ? { status: 'SENT', receipt } : { status: 'DUPLICATE' };
      }
    );
  };
}

export async function handler(sqsEvent: { Records: Array<{ body: string }> }) {
  return { batchItemFailures: [], received: sqsEvent.Records.length };
}
