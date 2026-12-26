# Component Test Run Results — LIB-305 (aws-serverless-notifications-worker-sample)

| Field | Value |
|---|---|
| **Epic** | `LIB-305` — Overdue Loan Late-Fee Notification & Member Suspension |
| **Repository** | `ajanardhanan/aws-serverless-notifications-worker-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/lib-305.component.test.ts` |
| **DryDock Sandbox** | `lib-305` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-26T17:01:28.434Z |
| **Result** | **5 Passed / 0 Failed** (858ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId | **PASS** | 4ms |
| Component Test (node --test) | R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage | **PASS** | 3ms |
| Component Test (node --test) | R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header | **PASS** | 8ms |
| Component Test (node --test) | R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata | **PASS** | 3ms |
| Existing Repo Regression | deduplicates repeated events and tags sandbox DynamoDB keys | **PASS** | 11ms |

## Raw `node --test` Runner Output
```text
▶ aws-serverless-notifications-worker-sample — LIB-305 (src/index.ts)
  ✔ R-NOTIFICATIONS-01: rejects requests missing idempotency correlationId (4.430909ms)
  ✔ R-NOTIFICATIONS-02: enforces epic domain thresholds and propagates W3C sandbox baggage (3.466437ms)
  ✔ R-NOTIFICATIONS-03: keeps baseline traffic isolated with zero sandbox baggage header (8.19974ms)
  ✔ R-NOTIFICATIONS-04: flags damaged returns for quarantine and reports epic metadata (2.66706ms)
✔ aws-serverless-notifications-worker-sample — LIB-305 (src/index.ts) (24.122339ms)
▶ notifications-worker standalone idempotency
  ✔ deduplicates repeated events and tags sandbox DynamoDB keys (10.726038ms)
✔ notifications-worker standalone idempotency (14.541734ms)
ℹ tests 5
ℹ suites 2
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 672.57647
```