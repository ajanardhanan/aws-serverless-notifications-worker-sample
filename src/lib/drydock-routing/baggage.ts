import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export interface SandboxContext {
  sandboxId?: string;
  correlationId: string;
  routingOverrides: Record<string, string>;
  isolatedTables: string[];
  isolatedDatabases: string[];
}

const storage = new AsyncLocalStorage<SandboxContext>();

export const SANDBOX_BAGGAGE_KEY = 'sandbox-id';
export const SANDBOX_HEADER_FALLBACK = 'x-sandbox-id';
export const CORRELATION_HEADER = 'x-correlation-id';

/**
 * Parse W3C `baggage` header (RFC-aligned key=value comma-separated list)
 * and extract `sandbox-id`. Falls back to `x-sandbox-id` header.
 */
export function parseSandboxId(
  headers: Record<string, string | string[] | undefined> | Headers
): string | undefined {
  const getHeader = (name: string): string | undefined => {
    if (headers instanceof Headers) {
      return headers.get(name) ?? undefined;
    }
    const lower = name.toLowerCase();
    for (const [k, v] of Object.entries(headers)) {
      if (k.toLowerCase() === lower) {
        return Array.isArray(v) ? v.join(',') : v;
      }
    }
    return undefined;
  };

  const baggage = getHeader('baggage');
  if (baggage) {
    for (const entry of baggage.split(',')) {
      const [rawPair] = entry.split(';');
      const eqIdx = rawPair.indexOf('=');
      if (eqIdx > 0) {
        const key = rawPair.slice(0, eqIdx).trim();
        const val = decodeURIComponent(rawPair.slice(eqIdx + 1).trim());
        if (key === SANDBOX_BAGGAGE_KEY && val) {
          return sanitizeSandboxId(val);
        }
      }
    }
  }

  const fallback = getHeader(SANDBOX_HEADER_FALLBACK);
  return fallback ? sanitizeSandboxId(fallback) : undefined;
}

/**
 * Enforce safe alphanumeric/hyphen sandbox identifiers (prevents header/SQL/topic injection).
 */
export function sanitizeSandboxId(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
  if (!cleaned || cleaned.length > 48) {
    throw new Error(`Invalid sandbox-id "${raw}": must be 1-48 chars [a-z0-9-_]`);
  }
  return cleaned;
}

/**
 * Merge `sandbox-id` into an existing W3C `baggage` header without clobbering
 * other OpenTelemetry baggage keys (e.g. tenant-id, trace flags).
 */
export function buildBaggageHeader(sandboxId?: string, existingBaggage?: string): string | undefined {
  const parts = (existingBaggage ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith(`${SANDBOX_BAGGAGE_KEY}=`));

  if (sandboxId) {
    parts.push(`${SANDBOX_BAGGAGE_KEY}=${encodeURIComponent(sanitizeSandboxId(sandboxId))}`);
  }
  return parts.length > 0 ? parts.join(',') : undefined;
}

export function injectSandboxHeaders(
  baseHeaders: Record<string, string> = {},
  ctx?: Partial<SandboxContext>
): Record<string, string> {
  const active = ctx ?? getSandboxContext();
  const out: Record<string, string> = { ...baseHeaders };
  const sandboxId = active?.sandboxId;
  const correlationId = active?.correlationId ?? randomUUID();

  if (sandboxId) {
    const baggage = buildBaggageHeader(sandboxId, out['baggage'] ?? out['Baggage']);
    if (baggage) out['baggage'] = baggage;
    out[SANDBOX_HEADER_FALLBACK] = sandboxId;
  }
  if (!out[CORRELATION_HEADER]) {
    out[CORRELATION_HEADER] = correlationId;
  }
  return out;
}

export function runWithSandboxContext<T>(
  ctx: Partial<SandboxContext>,
  fn: () => T
): T {
  const full: SandboxContext = {
    sandboxId: ctx.sandboxId ? sanitizeSandboxId(ctx.sandboxId) : undefined,
    correlationId: ctx.correlationId ?? randomUUID(),
    routingOverrides: ctx.routingOverrides ?? {},
    isolatedTables: ctx.isolatedTables ?? [],
    isolatedDatabases: ctx.isolatedDatabases ?? [],
  };
  return storage.run(full, fn);
}

export function getSandboxContext(): SandboxContext | undefined {
  return storage.getStore();
}

export function getCurrentSandboxId(): string | undefined {
  return storage.getStore()?.sandboxId;
}
