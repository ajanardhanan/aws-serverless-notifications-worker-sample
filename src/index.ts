import {
  resolveDynamoTarget,
  runWithSandboxContext,
  type SnsMessageAttributeValue,
} from './lib/drydock-routing/index.ts';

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

// =============================================================================
// LIB-208: Scheduled Recall & Branch Maintenance Closure (Forced Early Return + Bulk Due-Date Extension (aws-serverless-notifications-worker-sample)
// =============================================================================
export interface LIB208PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB208PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB208Policy(input: LIB208PolicyInput): LIB208PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-208',
    repo: 'aws-serverless-notifications-worker-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-305: Overdue Loan Late-Fee Notification & Member Suspension (aws-serverless-notifications-worker-sample)
// =============================================================================
export interface LIB305PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB305PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB305Policy(input: LIB305PolicyInput): LIB305PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-305',
    repo: 'aws-serverless-notifications-worker-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// RFC-2026-023: Waitlist Holds & Pickup Reservation (aws-serverless-notifications-worker-sample)
// =============================================================================
export interface RFC2026023PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface RFC2026023PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateRFC2026023Policy(input: RFC2026023PolicyInput): RFC2026023PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'RFC-2026-023',
    repo: 'aws-serverless-notifications-worker-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-208: Recall & Extension Orchestration (aws-serverless-notifications-worker-sample)
// =============================================================================
export interface LIB208PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB208PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB208Policy(input: LIB208PolicyInput): LIB208PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-208',
    repo: 'aws-serverless-notifications-worker-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}

// =============================================================================
// LIB-209: Damaged-Item Incident Reporting, Replacement Fee Assessment & Book Retirement (aws-serverless-notifications-worker-sample)
// =============================================================================
export interface LIB209PolicyInput {
  correlationId: string;
  sandboxId?: string;
  overdueDays?: number;
  fineCents?: number;
  damaged?: boolean;
  holdExpired?: boolean;
  memberId?: string;
  bookId?: string;
}

export interface LIB209PolicyResult {
  ok: boolean;
  epicKey: string;
  repo: string;
  action: string;
  assessedFineCents: number;
  suspendMember: boolean;
  quarantineBook: boolean;
  sandboxId: string;
  propagatedHeaders: Record<string, string>;
}

export function evaluateLIB209Policy(input: LIB209PolicyInput): LIB209PolicyResult {
  if (!input.correlationId || !input.correlationId.trim()) {
    throw new Error('Missing required idempotency correlationId');
  }
  const overdueDays = Math.max(0, Number(input.overdueDays ?? 0));
  const assessedFineCents = Number(input.fineCents ?? (input.damaged ? 1500 : overdueDays * 500));
  const suspendMember = assessedFineCents >= 1000;
  const quarantineBook = Boolean(input.damaged);
  const action = quarantineBook
    ? 'QUARANTINE_AND_NOTIFY'
    : input.holdExpired
      ? 'EXPIRE_WAITLIST_HOLD'
      : suspendMember
        ? 'ESCALATE_FINE_AND_SUSPEND'
        : 'RECORD_STANDARD_EVENT';

  return {
    ok: true,
    epicKey: 'LIB-209',
    repo: 'aws-serverless-notifications-worker-sample',
    action,
    assessedFineCents,
    suspendMember,
    quarantineBook,
    sandboxId: input.sandboxId ?? 'baseline',
    propagatedHeaders: input.sandboxId ? { baggage: `sandbox-id=${input.sandboxId}` } : {},
  };
}
