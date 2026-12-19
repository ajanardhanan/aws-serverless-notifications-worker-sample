import { getSandboxContext, sanitizeSandboxId } from './baggage.ts';

export type DataEngine =
  | 'aurora-mysql'
  | 'aurora-postgres'
  | 'cockroachdb'
  | 'dynamodb'
  | 'redis';

export interface RelationalRouteTarget {
  engine: 'aurora-mysql' | 'aurora-postgres' | 'cockroachdb';
  tier: 'tier1-logical' | 'tier2-isolated';
  databaseName: string;
  clusterIdentifier: string;
  tenantPrefix?: string;
}

/**
 * Redis Isolation:
 * Tier 1: Automatic key-prefix namespacing (`pr-1234:<key>`) on shared baseline Redis.
 */
export function resolveRedisKey(key: string, explicitSandboxId?: string): string {
  const sandboxId = explicitSandboxId ?? getSandboxContext()?.sandboxId;
  if (!sandboxId) return key;
  return `${sanitizeSandboxId(sandboxId)}:${key}`;
}

/**
 * DynamoDB Isolation:
 * - Tier 2 (Schema/GSI change): Routes to dedicated On-Demand prefixed table (`pr1234_<table>`).
 * - Tier 1 (No schema change): Uses shared baseline table with logical key isolation (`TEST#pr1234#<pk>`).
 */
export function resolveDynamoTarget(
  baseTableName: string,
  partitionKey: string,
  options?: { sandboxId?: string; isolatedTables?: string[] }
): { tableName: string; partitionKey: string; tier: 'tier1-logical' | 'tier2-isolated' } {
  const ctx = getSandboxContext();
  const sandboxId = options?.sandboxId ?? ctx?.sandboxId;
  if (!sandboxId) {
    return { tableName: baseTableName, partitionKey, tier: 'tier1-logical' };
  }

  const safeId = sanitizeSandboxId(sandboxId);
  const isolatedList = options?.isolatedTables ?? ctx?.isolatedTables ?? [];
  if (isolatedList.includes(baseTableName)) {
    return {
      tableName: `${safeId.replace(/-/g, '_')}_${baseTableName}`,
      partitionKey,
      tier: 'tier2-isolated',
    };
  }

  return {
    tableName: baseTableName,
    partitionKey: `TEST#${safeId}#${partitionKey}`,
    tier: 'tier1-logical',
  };
}

/**
 * Relational Isolation (Aurora MySQL, Aurora PostgreSQL, CockroachDB):
 * - Tier 1 (No schema migration): Shared baseline cluster + synthetic tenant/account prefix.
 * - Tier 2 (Schema migration PR):
 *     - Aurora MySQL/PG -> AWS Aurora Fast Clone cluster (`<cluster>-<sandbox>`)
 *     - CockroachDB -> Logical database / Virtual Cluster (`<db>_<sandbox>`) in <5 seconds
 */
export function resolveRelationalTarget(
  engine: 'aurora-mysql' | 'aurora-postgres' | 'cockroachdb',
  baseClusterId: string,
  baseDatabase: string,
  options?: { sandboxId?: string; isolatedDatabases?: string[] }
): RelationalRouteTarget {
  const ctx = getSandboxContext();
  const sandboxId = options?.sandboxId ?? ctx?.sandboxId;
  if (!sandboxId) {
    return {
      engine,
      tier: 'tier1-logical',
      databaseName: baseDatabase,
      clusterIdentifier: baseClusterId,
    };
  }

  const safeId = sanitizeSandboxId(sandboxId);
  const dbSlug = safeId.replace(/-/g, '_');
  const isolatedList = options?.isolatedDatabases ?? ctx?.isolatedDatabases ?? [];
  const needsIsolation = isolatedList.includes(baseDatabase);

  if (!needsIsolation) {
    return {
      engine,
      tier: 'tier1-logical',
      databaseName: baseDatabase,
      clusterIdentifier: baseClusterId,
      tenantPrefix: `sandbox_${dbSlug}`,
    };
  }

  if (engine === 'cockroachdb') {
    return {
      engine,
      tier: 'tier2-isolated',
      databaseName: `${baseDatabase}_${dbSlug}`,
      clusterIdentifier: baseClusterId,
    };
  }

  return {
    engine,
    tier: 'tier2-isolated',
    databaseName: baseDatabase,
    clusterIdentifier: `${baseClusterId}-${safeId}`,
  };
}
