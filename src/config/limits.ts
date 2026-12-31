import type { ResourceLimits } from '../types';

export const DEFAULT_RESOURCE_LIMITS: ResourceLimits = Object.freeze({
  maxFileBytes: 50 * 1024 * 1024,
  maxPages: 500,
  maxPixels: 25_000_000,
  maxRenderScale: 3,
  maxConcurrentRenders: 2,
  operationTimeoutMs: 120_000,
});

export function withResourceLimits(overrides: Partial<ResourceLimits> = {}): ResourceLimits {
  return Object.freeze({ ...DEFAULT_RESOURCE_LIMITS, ...overrides });
}
