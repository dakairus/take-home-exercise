import type { ApiErrorBody } from "../types/api";

export class ApiError extends Error {
  status: number;
  retryable: boolean;

  constructor(message: string, status = 0, retryable = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryable = retryable;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === "object" && value !== null;
}

/**
 * Fetch JSON with retries for transient failures (500s, 429s, network blips).
 */
export async function fetchJson<T = unknown>(
  url: string,
  options: RequestInit = {},
  maxAttempts = 4,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(url, options);

      if (response.ok) {
        return (await response.json()) as T;
      }

      const body: unknown = await response.json().catch(() => ({}));
      const message = isApiErrorBody(body)
        ? body.error || body.message || `Request failed (${response.status})`
        : `Request failed (${response.status})`;

      if (isRetryableStatus(response.status) && attempt < maxAttempts - 1) {
        const backoff =
          response.status === 429
            ? 1500 * (attempt + 1)
            : 400 * 2 ** attempt;
        await delay(backoff);
        continue;
      }

      throw new ApiError(
        message,
        response.status,
        isRetryableStatus(response.status),
      );
    } catch (error) {
      lastError = error;

      if (error instanceof ApiError) {
        if (error.retryable && attempt < maxAttempts - 1) {
          await delay(400 * 2 ** attempt);
          continue;
        }
        throw error;
      }

      if (attempt < maxAttempts - 1) {
        await delay(400 * 2 ** attempt);
        continue;
      }

      throw new ApiError(
        "Unable to reach the server. Check your connection and try again.",
        0,
        true,
      );
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new ApiError("Request failed after multiple attempts.", 0, true);
}
