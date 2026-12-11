import type { ConsentState } from "./types";

export const CONSENT_CHANGE_EVENT = "consentChange";

// @httpjpg/ui's Footer dispatches `openCookieSettings`; consent only listens.

declare global {
  interface WindowEventMap {
    consentChange: CustomEvent<ConsentState | null>;
    openCookieSettings: CustomEvent<void>;
  }
}
