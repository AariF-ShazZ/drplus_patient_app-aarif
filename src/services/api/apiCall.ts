import { api } from './api';
import { normalizeError } from './errors';
import type { QueryParams } from './types';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiCallOptions {
  readonly params?: QueryParams;
  readonly signal?: AbortSignal;
}

/**
 * Single entry point for all HTTP requests.
 * Automatically unwraps Express `{ success: true, data }` envelopes and normalizes errors to `ApiError`.
 */
export async function apiCall<T>(
  method: HttpMethod,
  url: string,
  body?: unknown,
  options?: ApiCallOptions,
): Promise<T> {
  try {
    const response = await api.request<unknown>({
      method,
      url,
      ...(body !== undefined ? { data: body } : {}),
      ...(options?.params ? { params: options.params } : {}),
      ...(options?.signal ? { signal: options.signal } : {}),
    });
    return unwrapData(response.data) as T;
  } catch (error: unknown) {
    throw normalizeError(error);
  }
}

function unwrapData(payload: unknown): unknown {
  if (payload === '' || payload === undefined || payload === null) {
    return undefined;
  }
  if (typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    if ((payload as { success: unknown }).success === true) {
      return (payload as { data: unknown }).data;
    }
  }
  return payload;
}
