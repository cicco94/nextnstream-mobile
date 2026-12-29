/** An HTTP answer that is not 2xx. A network failure stays the error thrown by fetch. */
export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

/** The backends sleep when nobody uses them: the first call can take many seconds. */
const TIMEOUT_MS = 60_000;

export async function request(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) throw new HttpError(response.status);
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export function postJson(url: string, body: unknown): Promise<Response> {
  return request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

/** Turns an error into a message a user can understand. */
export function errorMessage(err: unknown, service: string, messages: Partial<Record<number, string>>): string {
  if (!(err instanceof HttpError)) return `${service} is not reachable: check your connection and try again.`;
  if ([502, 503, 504].includes(err.status)) return `${service} is not reachable.`;
  return messages[err.status] ?? 'Unexpected error, please try again.';
}
