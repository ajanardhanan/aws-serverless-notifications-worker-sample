# Requirements — RFC-2026-023: Waitlist Holds & Pickup Reservation
> Repository: `ajanardhanan/aws-serverless-notifications-worker-sample` | RFC: `RFC-2026-023-v1` | Revision: v1
## EARS Acceptance Criteria
- **R-NOTIFICATIONS-01**: WHEN `aws-serverless-notifications-worker-sample` handles a request/event for "Waitlist Holds & Pickup Reservation", it SHALL enforce: | Tier | Significant (new book state + hold queue + claim contract) |.
- **R-NOTIFICATIONS-02**: IF inbound traffic or SNS events carry `sandbox-id`, THEN `aws-serverless-notifications-worker-sample` SHALL isolate state across DynamoDB, SNS->SQS and propagate `baggage: sandbox-id` downstream.
- **R-NOTIFICATIONS-03**: WHEN duplicate requests or SQS redeliveries arrive, `aws-serverless-notifications-worker-sample` SHALL remain strictly idempotent without side-effect duplication.
- **R-NOTIFICATIONS-04**: WHILE operating under sandbox load, `aws-serverless-notifications-worker-sample` SHALL keep p99 latency <= 120ms and zero baseline data/queue pollution.