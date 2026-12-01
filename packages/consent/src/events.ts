import type { ConsentState } from "./types";

/** Fired on the `window` whenever consent is saved or cleared. */
export const CONSENT_CHANGE_EVENT = "consentChange";

// `openCookieSettings` is dispatched by @httpjpg/ui's Footer; consent only listens.

declare global {
  interface WindowEventMap {
    consentChange: CustomEvent<ConsentState | null>;
    openCookieSettings: CustomEvent<void>;
  }
}
