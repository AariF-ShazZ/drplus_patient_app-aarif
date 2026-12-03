import { ApiError } from './errors';
import type { Page } from './types';

export function invalidResponse(): never {
  throw new ApiError({ kind: 'invalid-response' });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function expectRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : invalidResponse();
}

export function expectString(value: unknown): string {
  return typeof value === 'string' ? value : invalidResponse();
}

export function expectNonNegativeInteger(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value
    : invalidResponse();
}

export function parsePage<T>(data: unknown, parseItem: (item: unknown) => T): Page<T> {
  const record = expectRecord(data);
  if (!Array.isArray(record.items)) return invalidResponse();
  return {
    items: (record.items as unknown[]).map((item) => parseItem(item)),
    page: expectNonNegativeInteger(record.page),
    size: expectNonNegativeInteger(record.size),
    totalItems: expectNonNegativeInteger(record.totalItems),
    totalPages: expectNonNegativeInteger(record.totalPages),
  };
}
