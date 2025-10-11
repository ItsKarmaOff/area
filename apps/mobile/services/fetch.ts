import { getApi } from './config';
import { getToken } from './token';

export enum Methods {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

type BaseOpts = {
  path: string;
  token?: string;
  signal?: AbortSignal;
  timeoutMs?: number /* Default = 15000ms */;
};

type OptionMethods<T> =
  | ({ method: Methods.GET } & BaseOpts)
  | ({ method: Methods.DELETE } & BaseOpts)
  | ({
      method: Methods.POST | Methods.PUT;
      path: string;
      body?: T;
      token: string;
      contentType?: string;
    } & BaseOpts);

export async function fetchJSON<T>(opts: OptionMethods<T>) {
  const API = await getApi();
  const headers: Record<string, string> = {};
  const timeoutMs = opts.timeoutMs ?? 15000;

  let token = (opts as any).token as string | undefined;
  if (!token) {
    try {
      token = (await getToken()) ?? undefined;
    } catch {
      token = undefined;
    }
  }
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (opts.method !== Methods.GET && opts.method !== Methods.DELETE) {
    headers['Content-Type'] = (opts as any).contentType ?? 'application/json';
  }
  const url = API + opts.path;
  let bodyPreview: string | undefined = undefined;
  const hasBody = opts.method !== Methods.GET && opts.method !== Methods.DELETE;
  const bodyToSend = hasBody ? JSON.stringify((opts as any).body) : undefined;
  if (bodyToSend) bodyPreview = bodyToSend.slice(0, 2000);

  const controller = new AbortController();
  const signals: AbortSignal[] = [];
  if (opts.signal) signals.push(opts.signal);
  signals.push(controller.signal);

  let externalListener: (() => void) | undefined;
  if (opts.signal) {
    externalListener = () => controller.abort();
    if (!opts.signal.aborted) opts.signal.addEventListener('abort', externalListener);
    else controller.abort();
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  if (timeoutMs && timeoutMs > 0) {
    timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  }

  try {
    const res = await fetch(url, {
      method: opts.method,
      headers,
      credentials: 'include',
      signal: controller.signal,
      ...(hasBody && { body: bodyToSend }),
    });

    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }

    if (!res.ok) {
      const errorMessage =
        (parsed && typeof parsed === 'object' && (parsed.message || parsed.error)) ||
        `HTTP ${res.status}: ${res.statusText}`;
      const error = new Error(errorMessage) as any;
      error.status = res.status;
      error.statusText = res.statusText;
      error.data = parsed;
      error.url = url;
      error.method = opts.method;
      error.headers = headers;
      error.body = bodyPreview;
      throw error;
    }

    return parsed as T;
  } catch (err: any) {
    if (externalListener && opts.signal) opts.signal.removeEventListener('abort', externalListener);
    if (timeoutId) clearTimeout(timeoutId);

    if (err && err.name === 'AbortError') {
      const error = new Error(`Request aborted${opts.timeoutMs ? ' (timeout)' : ''}`) as any;
      error.name = 'AbortError';
      error.url = url;
      error.method = opts.method;
      error.headers = headers;
      error.body = bodyPreview;
      throw error;
    }

    if (err && err.status) throw err;

    const message = `Network request failed: ${String(err?.message ?? err)}`;
    const error = new Error(message) as any;
    error.original = err;
    error.url = url;
    error.method = opts.method;
    error.headers = headers;
    error.body = bodyPreview;

    throw error;
  } finally {
    if (externalListener && opts.signal) opts.signal.removeEventListener('abort', externalListener);
    if (timeoutId) clearTimeout(timeoutId);
  }
}
