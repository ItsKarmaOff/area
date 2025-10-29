const API = `${import.meta.env.VITE_SERVER_URL}:${import.meta.env.VITE_SERVER_PORT}`;

export enum Methods {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  DELETE = "DELETE",
}

class FetchError extends Error {
  status: number;
  data: unknown;
  rawMessage: unknown;

  constructor(message: string | unknown, status: number, data: unknown) {
    // Call parent constructor with string message
    super(typeof message === "string" ? message : "Request failed");

    // Store the raw message (can be string or array) for parsing later
    this.rawMessage = message;

    this.status = status;
    this.data = data;

    Object.setPrototypeOf(this, FetchError.prototype);
  }
}

type OptionMethods<T> =
  | { method: Methods.GET; path: string; token: string }
  | { method: Methods.DELETE; path: string; token: string }
  | {
      method: Methods.POST | Methods.PUT;
      path: string;
      body?: T;
      token: string;
      contentType?: string;
    };

export async function fetchJSON<T>(opts: OptionMethods<T>) {
  const response = await fetch(API + opts.path, {
    method: opts.method,
    headers: {
      ...(opts.method !== Methods.GET &&
        opts.method !== Methods.DELETE && {
          "Content-Type": opts.contentType ?? "application/json",
        }),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      mode: "cors",
    },
    ...(opts.method !== Methods.GET &&
      opts.method !== Methods.DELETE && {
        body: JSON.stringify(opts.body),
      }),
    credentials: "include", // to get the cookies in backend
  });

  const result = await response.json();

  if (!response.ok) {
    console.log(
      "Fetch error:",
      result,
      "at route:",
      opts.path,
      "with method:",
      opts.method
    );
    throw new FetchError(
      result.message ||
        result.error ||
        `HTTP ${response.status}: ${response.statusText}`,
      response.status,
      result
    );
  }

  return result;
}
