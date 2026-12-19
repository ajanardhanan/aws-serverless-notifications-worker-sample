import { getSandboxContext, injectSandboxHeaders, sanitizeSandboxId } from './baggage.ts';

export interface SnsMessageAttributeValue {
  DataType: 'String' | 'Number' | 'Binary';
  StringValue?: string;
}

export const SNS_SANDBOX_ATTRIBUTE = 'sandbox_id';

/**
 * Generates AWS-native SNS Subscription Filter Policy JSON.
 *
 * - Ephemeral worker queue: matches ONLY messages with `sandbox_id == sandboxId`.
 * - Baseline worker queue: matches ONLY messages where `sandbox_id` does NOT exist
 *   (so baseline workers NEVER drain PR messages, and ephemeral workers NEVER drain baseline traffic).
 */
export function generateSnsFilterPolicy(sandboxId?: string): Record<string, unknown> {
  if (sandboxId) {
    return {
      [SNS_SANDBOX_ATTRIBUTE]: [sanitizeSandboxId(sandboxId)],
    };
  }
  return {
    [SNS_SANDBOX_ATTRIBUTE]: [{ exists: false }],
  };
}

/**
 * Evaluates an AWS SNS Subscription Filter Policy locally (for simulation & unit testing).
 * Mirrors AWS SNS filter policy semantics for exact string match and `exists: false`.
 */
export function matchesSnsFilterPolicy(
  filterPolicy: Record<string, unknown>,
  messageAttributes: Record<string, SnsMessageAttributeValue> = {}
): boolean {
  for (const [attrName, ruleList] of Object.entries(filterPolicy)) {
    if (!Array.isArray(ruleList)) continue;
    const attr = messageAttributes[attrName];
    const matchedAny = ruleList.some((rule) => {
      if (typeof rule === 'string') {
        return attr?.StringValue === rule;
      }
      if (rule && typeof rule === 'object' && 'exists' in rule) {
        const shouldExist = Boolean((rule as { exists: boolean }).exists);
        return shouldExist ? attr !== undefined : attr === undefined;
      }
      if (rule && typeof rule === 'object' && 'anything-but' in rule) {
        const excluded = (rule as { 'anything-but': string[] })['anything-but'];
        return attr?.StringValue !== undefined && !excluded.includes(attr.StringValue);
      }
      return false;
    });
    if (!matchedAny) return false;
  }
  return true;
}

/**
 * Automatically injects `sandbox_id` into AWS SNS/SQS MessageAttributes from the
 * active AsyncLocalStorage sandbox context (or explicit override).
 */
export function buildSnsMessageAttributes(
  extra: Record<string, SnsMessageAttributeValue> = {},
  explicitSandboxId?: string
): Record<string, SnsMessageAttributeValue> {
  const sandboxId = explicitSandboxId ?? getSandboxContext()?.sandboxId;
  const attrs: Record<string, SnsMessageAttributeValue> = { ...extra };
  if (sandboxId) {
    attrs[SNS_SANDBOX_ATTRIBUTE] = {
      DataType: 'String',
      StringValue: sanitizeSandboxId(sandboxId),
    };
  }
  return attrs;
}

/**
 * Pattern B (Direct-to-SQS without SNS Topic):
 * Resolves the ephemeral SQS queue URL when an active override exists for the current
 * sandbox, falling back seamlessly to the baseline SQS queue URL.
 */
export function resolveDirectSqsQueueUrl(
  baseQueueName: string,
  baselineQueueUrl: string,
  ephemeralQueueOverrides: Record<string, string> = {},
  explicitSandboxId?: string
): string {
  const sandboxId = explicitSandboxId ?? getSandboxContext()?.sandboxId;
  if (!sandboxId) return baselineQueueUrl;
  const key = `${baseQueueName}:${sanitizeSandboxId(sandboxId)}`;
  return ephemeralQueueOverrides[key] ?? baselineQueueUrl;
}

/**
 * Service-to-service HTTP fetch helper that:
 * 1. Automatically propagates W3C `baggage` (`sandbox-id`) and `x-correlation-id`.
 * 2. In Serverless / Local mode, resolves the service base URL from the overlay routing table
 *    (falling back to the baseline URL when that service isn't part of the PR slice).
 * 3. In EKS + Istio mode, hits the baseline K8s DNS name directly and lets Envoy route on `baggage`.
 */
export async function sandboxFetch(
  serviceName: string,
  path: string,
  baselineBaseUrl: string,
  init: RequestInit = {},
  overrides?: Record<string, string>
): Promise<Response> {
  const ctx = getSandboxContext();
  const effectiveOverrides = overrides ?? ctx?.routingOverrides ?? {};
  const targetBase = (effectiveOverrides[serviceName] ?? baselineBaseUrl).replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const rawHeaders: Record<string, string> = {};
  if (init.headers) {
    if (init.headers instanceof Headers) {
      init.headers.forEach((v, k) => {
        rawHeaders[k] = v;
      });
    } else if (Array.isArray(init.headers)) {
      for (const [k, v] of init.headers) rawHeaders[k] = v;
    } else {
      Object.assign(rawHeaders, init.headers);
    }
  }

  const propagatedHeaders = injectSandboxHeaders(rawHeaders, ctx);
  return fetch(`${targetBase}${normalizedPath}`, {
    ...init,
    headers: propagatedHeaders,
  });
}
