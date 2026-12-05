import { isAxiosError, isCancel } from 'axios';

import type { FieldErrors } from './types';

/**
 * Normalized error kinds matching the DrPlus patient website (`shared/api/errors.ts`).
 * Screens switch on `kind` / `code` — never on raw Axios internals or server messages.
 */
export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation'
  | 'conflict'
  | 'rate-limited'
  | 'server'
  | 'invalid-response'
  | 'unknown';

export interface ApiErrorInit {
  readonly kind: ApiErrorKind;
  readonly status?: number | undefined;
  readonly code?: string | undefined;
  readonly fieldErrors?: FieldErrors | undefined;
  readonly requestId?: string | undefined;
}

/**
 * Privacy-safe error class: never carries request bodies, headers, tokens, or raw PHI strings.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly fieldErrors: FieldErrors | undefined;
  readonly requestId: string | undefined;

  constructor({ kind, status, code, fieldErrors, requestId }: ApiErrorInit) {
    super(
      status === undefined
        ? `API request failed (${kind})`
        : `API request failed (${kind}, ${String(status)})`,
    );
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.requestId = requestId;
  }

  get retryable(): boolean {
    return isRetryableKind(this.kind);
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function isRetryableKind(kind: ApiErrorKind): boolean {
  return kind === 'network' || kind === 'timeout' || kind === 'server';
}

const MAX_TEXT_LENGTH = 128;
const SAFE_CODE = /^[A-Za-z0-9_.-]+$/;
const SAFE_REQUEST_ID = /^[A-Za-z0-9_.:-]+$/;
const REQUEST_ID_HEADER = 'x-request-id';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readSafeText(value: unknown, pattern: RegExp): string | undefined {
  return typeof value === 'string' && value.length <= MAX_TEXT_LENGTH && pattern.test(value)
    ? value
    : undefined;
}

function readFieldErrors(value: unknown): FieldErrors | undefined {
  if (!Array.isArray(value)) return undefined;
  const result: Record<string, string> = {};
  for (const entry of value as unknown[]) {
    if (!isRecord(entry)) continue;
    const { field, message } = entry;
    if (typeof field !== 'string' || typeof message !== 'string') continue;
    if (field === '' || field.length > MAX_TEXT_LENGTH || message === '') continue;
    if (!Object.prototype.hasOwnProperty.call(result, field)) {
      result[field] = message;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

interface ParsedBody {
  readonly code: string | undefined;
  readonly fieldErrors: FieldErrors | undefined;
  readonly requestId: string | undefined;
}

function parseErrorBody(body: unknown): ParsedBody {
  if (!isRecord(body)) return { code: undefined, fieldErrors: undefined, requestId: undefined };
  const nested = isRecord(body.error) ? body.error : undefined;
  return {
    code: readSafeText(body.code, SAFE_CODE) ?? readSafeText(nested?.code, SAFE_CODE),
    fieldErrors: readFieldErrors(body.fieldErrors ?? nested?.fieldErrors ?? body.errors),
    requestId: readSafeText(body.requestId, SAFE_REQUEST_ID),
  };
}

function kindForStatus(status: number, hasFieldErrors: boolean): ApiErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 422) return 'validation';
  if (status === 400) return hasFieldErrors ? 'validation' : 'unknown';
  if (status === 409) return 'conflict';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'server';
  return 'unknown';
}

function readHeader(headers: unknown, name: string): string | undefined {
  if (typeof headers !== 'object' || headers === null) return undefined;
  const getter = (headers as { get?: unknown }).get;
  const value: unknown =
    typeof getter === 'function'
      ? (getter as (this: unknown, key: string) => unknown).call(headers, name)
      : (headers as Record<string, unknown>)[name];
  return readSafeText(value, SAFE_REQUEST_ID);
}

function isAbort(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isCancel(error) || isAbort(error)) return new ApiError({ kind: 'cancelled' });

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError({ kind: 'timeout' });
    }
    const { response } = error;
    if (!response) return new ApiError({ kind: 'network' });

    const body = parseErrorBody(response.data);
    return new ApiError({
      kind: kindForStatus(response.status, body.fieldErrors !== undefined),
      status: response.status,
      code: body.code,
      fieldErrors: body.fieldErrors,
      requestId: body.requestId ?? readHeader(response.headers, REQUEST_ID_HEADER),
    });
  }

  return new ApiError({ kind: 'unknown' });
}
