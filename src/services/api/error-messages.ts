import { type ApiErrorKind, normalizeError } from './errors';

const KIND_MESSAGES: Readonly<Record<ApiErrorKind, string>> = {
  network: "We couldn't reach the server. Check your connection and make sure the backend is running.",
  timeout: 'The server took too long to respond. Please try again.',
  cancelled: 'The request was cancelled.',
  unauthorized: 'Your session has ended. Please sign in again.',
  forbidden: "You don't have permission to do this.",
  'not-found': "We couldn't find what you were looking for.",
  validation: "Some of the information isn't valid. Please review it and try again.",
  conflict: 'This record already exists or was updated elsewhere.',
  'rate-limited': 'Too many requests. Please wait a moment and try again.',
  server: 'The service ran into a problem. Please try again shortly.',
  'invalid-response': "The server sent a response we couldn't understand.",
  unknown: 'Something went wrong. Please try again.',
};

export interface DescribeOptions {
  readonly codes?: Readonly<Record<string, string>>;
}

export function describeApiError(error: unknown, { codes }: DescribeOptions = {}): string {
  const apiError = normalizeError(error);
  if (
    codes &&
    apiError.code !== undefined &&
    Object.prototype.hasOwnProperty.call(codes, apiError.code)
  ) {
    const featureMessage = codes[apiError.code];
    if (featureMessage !== undefined) return featureMessage;
  }
  return KIND_MESSAGES[apiError.kind];
}
