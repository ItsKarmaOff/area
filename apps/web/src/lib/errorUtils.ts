/**
 * Parse error message from server response
 * Handles both simple string messages and validation error arrays
 */
export function parseErrorMessage(error: unknown): string {
  if (!error) {
    return "An error occurred";
  }

  // If error is an Error object
  if (error instanceof Error) {
    // Check if the error has a message property
    const errorObj = error as Error & { message: unknown };

    // If message is an array of validation errors
    if (Array.isArray(errorObj.message)) {
      const messages = errorObj.message
        .map((err: { msg?: string }) => err.msg)
        .filter(Boolean);

      return messages.length > 0
        ? messages.join(", ")
        : "Validation failed";
    }

    // If message is a string
    if (typeof errorObj.message === "string") {
      return errorObj.message;
    }
  }

  // If error is a plain object with message property
  if (typeof error === "object" && "message" in error) {
    const errorObj = error as { message: unknown };

    // If message is an array of validation errors
    if (Array.isArray(errorObj.message)) {
      const messages = errorObj.message
        .map((err: { msg?: string }) => err.msg)
        .filter(Boolean);

      return messages.length > 0
        ? messages.join(", ")
        : "Validation failed";
    }

    // If message is a string
    if (typeof errorObj.message === "string") {
      return errorObj.message;
    }
  }

  // Fallback
  return "An error occurred";
}
