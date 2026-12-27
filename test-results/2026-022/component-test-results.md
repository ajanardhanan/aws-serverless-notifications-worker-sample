# Component Test Run Results — 2026-022 (aws-serverless-notifications-worker-sample)

| Field | Value |
|---|---|
| **Epic** | `2026-022` — Book Quarantine on Loan Dispute (event-driven) |
| **Repository** | `ajanardhanan/aws-serverless-notifications-worker-sample` |
| **Source Modified** | `src/index.ts` |
| **Component Test File** | `tests/component/2026-022.component.test.ts` |
| **DryDock Sandbox** | `2026-022` (https://drydock-deploy-platform-421581751516.us-central1.run.app) |
| **Executed At** | 2026-12-27T01:28:57.205Z |
| **Result** | **0 Passed / 1 Failed** (262ms) |

## Executed Test Cases
| Suite | Test Case | Status | Duration |
|---|---|---|---|
| Component Test (node --test) | aws-serverless-notifications-worker-sample: tests/service.test.ts + tests/component/2026-022.component.test.ts | **FAIL** | 262ms |

## Raw `node --test` Runner Output
```text
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

file:///tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/src/index.ts:178
// =============================================================================
export interface 2026022PolicyInput {
       ^^^^^^^^^
  correlationId: string;

SyntaxError [ERR_INVALID_TYPESCRIPT_SYNTAX]: Expected '{', got 'interface'
    at parseTypeScript (node:internal/modules/typescript:72:36)
    at processTypeScriptCode (node:internal/modules/typescript:146:42)
    at stripTypeScriptModuleTypes (node:internal/modules/typescript:215:22)
    at ModuleLoader.<anonymous> (node:internal/modules/esm/translators:680:29)
    at #translate (node:internal/modules/esm/loader:438:20)
    at afterLoad (node:internal/modules/esm/loader:506:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:511:12)
    at #getOrCreateModuleJobAfterResolve (node:internal/modules/esm/loader:564:36)
    at afterResolve (node:internal/modules/esm/loader:611:52)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:617:12) {
  code: 'ERR_INVALID_TYPESCRIPT_SYNTAX'
}

Node.js v24.24.0
✖ /tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/tests/component/2026-022.component.test.ts (179.577241ms)
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

file:///tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/src/index.ts:178
// =============================================================================
export interface 2026022PolicyInput {
       ^^^^^^^^^
  correlationId: string;

SyntaxError [ERR_INVALID_TYPESCRIPT_SYNTAX]: Expected '{', got 'interface'
    at parseTypeScript (node:internal/modules/typescript:72:36)
    at processTypeScriptCode (node:internal/modules/typescript:146:42)
    at stripTypeScriptModuleTypes (node:internal/modules/typescript:215:22)
    at ModuleLoader.<anonymous> (node:internal/modules/esm/translators:680:29)
    at #translate (node:internal/modules/esm/loader:438:20)
    at afterLoad (node:internal/modules/esm/loader:506:29)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:511:12)
    at #getOrCreateModuleJobAfterResolve (node:internal/modules/esm/loader:564:36)
    at afterResolve (node:internal/modules/esm/loader:611:52)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:617:12) {
  code: 'ERR_INVALID_TYPESCRIPT_SYNTAX'
}

Node.js v24.24.0
✖ /tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/tests/service.test.ts (176.541907ms)
ℹ tests 2
ℹ suites 0
ℹ pass 0
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 194.213566

✖ failing tests:

test at tests/component/2026-022.component.test.ts:1:1
✖ /tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/tests/component/2026-022.component.test.ts (179.577241ms)
  'test failed'

test at tests/service.test.ts:1:1
✖ /tmp/sdd-repo-aws-serverless-notifications-worker-sample-1798334944910-c6a1/tests/service.test.ts (176.541907ms)
  'test failed'
```