# Component Test Run Results — RFC-2026-022 (aws-serverless-notifications-worker-sample)

| Field | Value |
|---|---|
| **Epic** | `RFC-2026-022` — Book Quarantine on Loan Dispute (event-driven) |
| **Repository** | `ajanardhanan/aws-serverless-notifications-worker-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/rfc-2026-022.component.test.ts` |
| **DryDock Sandbox** | `rfc-2026-022` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:33:53.426Z |
| **Result** | **5 Passed / 0 Failed** (507ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId | **PASS** | 47ms |
| Component Test (node --test) | R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 0ms |
| Component Test (node --test) | R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 1ms |
| Component Test (node --test) | R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 0ms |
| Existing Repo Regression | deduplicates repeated events and tags sandbox DynamoDB keys | **PASS** | 2ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-notifications-worker-sample — RFC-2026-022 (src/index.ts)
  ✔ R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId (47.263733ms)
  ✔ R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (0.376739ms)
  ✔ R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header (0.670749ms)
  ✔ R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata (0.154826ms)
✔ aws-serverless-notifications-worker-sample — RFC-2026-022 (src/index.ts) (50.058579ms)
▶ notifications-worker standalone idempotency
  ✔ deduplicates repeated events and tags sandbox DynamoDB keys (2.467174ms)
✔ notifications-worker standalone idempotency (3.658829ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 381.618166
```