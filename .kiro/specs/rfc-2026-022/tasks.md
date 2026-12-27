# Tasks — RFC-2026-022: Book Quarantine on Loan Dispute (event-driven)
> Repository: `ajanardhanan/aws-serverless-notifications-worker-sample` | Linked RFC: `RFC-2026-022-v1`

## Implementation & Verification Checklist
- [ ] Implement business rules & contract updates for R-NOTIFICATIONS-01, R-NOTIFICATIONS-02, R-NOTIFICATIONS-03, R-NOTIFICATIONS-04
- [ ] Add unit + consumer-driven contract tests covering happy path, error codes, and idempotency
- [ ] Verify DryDock sandbox isolation (W3C baggage / SNS filter policy / data prefixing)
- [ ] Run verification suite: `node --test ./tests/service.test.ts` · `sam validate`