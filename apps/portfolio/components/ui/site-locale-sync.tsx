import { DEFAULT_LOCALE } from "@/lib/locale";
import { getSiteConfig } from "@/lib/queries/config";

import { LocaleSync } from "./locale-sync";

// For routes without a story: a client navigation from a German page would keep its lang.
export async function SiteLocaleSync() {
  const site = await getSiteConfig();
  return <LocaleSync lang={site.htmlLang || DEFAULT_LOCALE} />;
}
