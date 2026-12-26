# Design — LIB-208: Scheduled Recall & Branch Maintenance Closure (Forced Early Return + Bulk Due-Date Extension
> Repository: `ajanardhanan/aws-serverless-notifications-worker-sample` | SME: Member Notifications SME (@notifications-codeowners) | Domain: communications (async-worker)

## Interfaces & Events
- SNS -> SQS consumer handling `FineAssessed` (SMS), `LoanCreated` (Email), `WaitlistHoldReady` (SMS/Email), and `BookQuarantineRequested` (Ops alert)
- DynamoDB idempotent delivery receipts table (`receiptKey = eventId + channel`)

## Technical & DryDock Isolation Contract
- Reads `sandbox_id` from SNS MessageAttributes and suppresses external SMS/Email delivery in sandbox mode (writes to sandbox receipt sink).
- Baseline SQS queue attaches `{"sandbox_id": [{"exists": false}]}` so ephemeral test notifications never trigger real patron alerts.
- At-most-once patron notification enforced via conditional DynamoDB PutItem on delivery receipt.

## Target Files
- `src/worker/templates.ts (new pickup reminder, hold expiration, & quarantine ops alert templates)`
- `src/worker/dispatcher.ts (channel routing + idempotent receipt deduplication)`
- `template.yml (SNS Filter Policy isolation for sandbox vs baseline SQS queue)`
- `tests/service.test.ts (template rendering + duplicate-event suppression tests)`