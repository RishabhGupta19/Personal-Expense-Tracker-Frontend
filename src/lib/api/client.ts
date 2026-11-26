import { errorSchema, type TransactionFilters, type SummaryFilters } from './contracts';

export type HttpMethod = 'GET' | 'POST' | 'PATCH';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export class NetworkError extends Error {
  constructor(message = 'Could not reach the server. Check your connection.') {
    super(message);
    this.name = 'NetworkError';
  }
}

export interface ApiRequestOptions {
  path: string;
  token: string;
  baseUrl: string;
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/** Build a query string from defined values. Never includes the token. */
export function toQueryString(
  values: Record<string, string | number | boolean | null | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const result = params.toString();
  return result ? `?${result}` : '';
}

export function transactionQuery(filters: TransactionFilters): string {
  return toQueryString({ ...filters });
}

export function summaryQuery(filters: SummaryFilters): string {
  return toQueryString({ ...filters });
}

export async function apiRequest<T = unknown>({
  path,
  token,
  baseUrl,
  method = 'GET',
  body,
  signal,
}: ApiRequestOptions): Promise<T> {
  if (method !== 'GET' && isOffline()) {
    throw new NetworkError('You are offline. Changes are disabled until you reconnect.');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new NetworkError();
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const parsed = errorSchema.safeParse(payload);
    const code = parsed.success ? parsed.data.error.code : 'REQUEST_FAILED';
    const message = parsed.success
      ? parsed.data.error.message
      : `Request failed (${response.status})`;
    if (response.status === 401) {
      window.dispatchEvent(new CustomEvent('paisa:unauthorized'));
    }
    // The token and request body are intentionally never included here.
    throw new ApiError(response.status, code, message);
  }

  return payload as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof NetworkError) return error.message;
  return 'Something went wrong. Please try again.';
}
