import { DEFAULT_LOCALE } from "@/lib/locale";
import { getSiteConfig } from "@/lib/queries/config";

import { LocaleSync } from "./locale-sync";

export async function SiteLocaleSync() {
  const site = await getSiteConfig();
  return <LocaleSync lang={site.htmlLang || DEFAULT_LOCALE} />;
}
