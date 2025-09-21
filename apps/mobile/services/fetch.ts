import { getApi } from './config';

export enum Methods {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

type OptionMethods<T> =
  | { method: Methods.GET; path: string; token?: string }
  | { method: Methods.DELETE; path: string; token?: string }
  | {
      method: Methods.POST | Methods.PUT;
      path: string;
      body: T;
      token?: string;
      contentType?: string;
    };

export async function fetchJSON<T>(opts: OptionMethods<T>) {
  const API = getApi();
  const headers: Record<string, string> = {};

  if (opts.method !== Methods.GET && opts.method !== Methods.DELETE) {
    if ((opts as any).token) headers['Authorization'] = `Bearer ${(opts as any).token}`;
    headers['Content-Type'] = (opts as any).contentType ?? 'application/json';
  }
  const url = API + opts.path;
  let bodyPreview: string | undefined = undefined;
  const hasBody = opts.method !== Methods.GET && opts.method !== Methods.DELETE;
  const bodyToSend = hasBody ? JSON.stringify((opts as any).body) : undefined;
  if (bodyToSend) bodyPreview = bodyToSend.slice(0, 2000);

  try {
    const res = await fetch(url, {
      method: opts.method,
      headers,
      credentials: 'include',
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
    if (err && err.status) throw err;

    const message = `Network request failed: ${String(err?.message ?? err)}`;
    const error = new Error(message) as any;
    error.original = err;
    error.url = url;
    error.method = opts.method;
    error.headers = headers;
    error.body = bodyPreview;

    throw error;
  }
}
