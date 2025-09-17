const API = "http://localhost:8080";

export enum Methods {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

type OptionMethods<T> =
  | { method: Methods.GET; path: string }
  | { method: Methods.DELETE; path: string }
  | {
      method: Methods.POST | Methods.PUT;
      path: string;
      body: T;
      contentType?: string;
    };

export async function fetchJSON<T>(opts: OptionMethods<T>) {
  const token = "";

  const response = await fetch(API + opts.path, {
    method: opts.method,
    headers: {
      ...(opts.method !== Methods.GET &&
        opts.method !== Methods.DELETE && {
          Authorization: `Bearer ${token}`,
          "Content-Type": opts.contentType ?? "application/json",
        }),
    },
    ...(opts.method !== Methods.GET &&
      opts.method !== Methods.DELETE && {
        body: JSON.stringify(opts.body),
      }),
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
