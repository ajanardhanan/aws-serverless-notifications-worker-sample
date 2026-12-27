# Requirements — RFC-2026-022: Book Quarantine on Loan Dispute (event-driven)
> Repository: `ajanardhanan/aws-serverless-notifications-worker-sample` | RFC: `RFC-2026-022-v1` | Revision: v1
## EARS Acceptance Criteria
- **R-NOTIFICATIONS-01**: WHEN `aws-serverless-notifications-worker-sample` handles a request/event for "Book Quarantine on Loan Dispute (event-driven)", it SHALL enforce: | Tier | Significant (new cross-service async contract + new IaC) |.
- **R-NOTIFICATIONS-02**: IF inbound traffic or SNS events carry `sandbox-id`, THEN `aws-serverless-notifications-worker-sample` SHALL isolate state across DynamoDB, SNS->SQS and propagate `baggage: sandbox-id` downstream.
- **R-NOTIFICATIONS-03**: WHEN duplicate requests or SQS redeliveries arrive, `aws-serverless-notifications-worker-sample` SHALL remain strictly idempotent without side-effect duplication.
- **R-NOTIFICATIONS-04**: WHILE operating under sandbox load, `aws-serverless-notifications-worker-sample` SHALL keep p99 latency <= 120ms and zero baseline data/queue pollution.