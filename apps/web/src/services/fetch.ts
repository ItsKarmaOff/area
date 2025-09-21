const API = "http://localhost:8080";

export enum Methods {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

type OptionMethods<T> =
  | { method: Methods.GET; path: string; token: string }
  | { method: Methods.DELETE; path: string; token: string }
  | {
      method: Methods.POST | Methods.PUT;
      path: string;
      body: T;
      token: string;
      contentType?: string;
    };

export async function fetchJSON<T>(opts: OptionMethods<T>) {
  const response = await fetch(API + opts.path, {
    method: opts.method,
    headers: {
      ...(opts.method !== Methods.GET &&
        opts.method !== Methods.DELETE && {
          ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
          "Content-Type": opts.contentType ?? "application/json",
          mode: "cors",
        }),
    },
    ...(opts.method !== Methods.GET &&
      opts.method !== Methods.DELETE && {
        body: JSON.stringify(opts.body),
      }),
    credentials: "include", // to get the cookies in backend
  });

  const result = await response.json();

  if (!response.ok) {
    const errorMessage =
      result.message ||
      result.error ||
      `HTTP ${response.status}: ${response.statusText}`;
    const error = new Error(errorMessage);

    (error as any).status = response.status;
    (error as any).data = result;

    throw error;
  }

  return result;
}
