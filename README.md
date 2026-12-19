# aws-serverless-notifications-worker-sample

Library **Notifications Worker** (TypeScript + AWS SAM + SNS → SQS + DynamoDB idempotent receipts), instrumented with **Pismo DryDock** SNS Subscription Filter Policy isolation.

## Events Consumed
- `FineAssessed` (SMS notification)
- `LoanCreated` (Email confirmation)
- `BookQuarantineRequested` (Ops alert)

## Test Locally
```bash
node --test ./tests/service.test.ts
```

## Deploy with AWS SAM
```bash
sam build
sam deploy --stack-name library-notifications-baseline --capabilities CAPABILITY_IAM --resolve-s3 \
  --parameter-overrides Stage=staging SandboxId="" DomainEventsTopicArn=<ARN>
```
