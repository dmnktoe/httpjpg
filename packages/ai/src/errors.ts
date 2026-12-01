export class GroqApiError extends Error {
  readonly status: number;
  /** Seconds Groq asked to wait (its `retry-after` header), when it said. */
  readonly retryAfter: number | null;

  constructor(status: number, message: string, retryAfter: number | null = null) {
    super(message);
    this.name = "GroqApiError";
    this.status = status;
    this.retryAfter = retryAfter;
  }

  get isTransient(): boolean {
    return this.status === 429 || this.status >= 500;
  }
}

/** No API key configured: callers degrade instead of answering 500. */
export class GroqNotConfiguredError extends Error {
  constructor(message = "GROQ_API_KEY is not configured") {
    super(message);
    this.name = "GroqNotConfiguredError";
  }
}
