export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly body: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

export const AUTHENTICATION_REQUIRED_EVENT = 'devpilot:authentication-required';

function responseMessage(body: unknown, status: number): string {
  if (typeof body === 'string' && body.trim()) return body;
  if (body && typeof body === 'object') {
    const value = body as Record<string, unknown>;
    for (const key of ['message', 'detail', 'error', 'title']) {
      if (typeof value[key] === 'string' && value[key]) return value[key] as string;
    }
  }
  return `Request failed (${status}).`;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function csrfTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const cookie = document.cookie.split(';').map((item) => item.trim())
    .find((item) => item.startsWith('XSRF-TOKEN='));
  if (!cookie) return null;
  const value = cookie.slice('XSRF-TOKEN='.length);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const method = (init.method || 'GET').toUpperCase();
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method) && !headers.has('X-XSRF-TOKEN')) {
    const token = csrfTokenFromCookie();
    if (token) headers.set('X-XSRF-TOKEN', token);
  }

  const response = await fetch(path, { ...init, headers, credentials: 'include' });
  const rawBody = response.status === 204 ? '' : await response.text();
  let body: unknown;
  if (rawBody) {
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = rawBody;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTHENTICATION_REQUIRED_EVENT));
    }
    throw new ApiError(responseMessage(body, response.status), response.status, body);
  }

  return body as T;
}
