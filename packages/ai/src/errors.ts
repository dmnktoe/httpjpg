export class GroqApiError extends Error {
  readonly status: number;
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

export class GroqNotConfiguredError extends Error {
  constructor(message = "GROQ_API_KEY is not configured") {
    super(message);
    this.name = "GroqNotConfiguredError";
  }
}
