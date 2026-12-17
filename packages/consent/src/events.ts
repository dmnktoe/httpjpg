import type { ConsentState } from "./types";

export const CONSENT_CHANGE_EVENT = "consentChange";

declare global {
  interface WindowEventMap {
    consentChange: CustomEvent<ConsentState | null>;
    openCookieSettings: CustomEvent<void>;
  }
}
