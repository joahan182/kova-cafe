import "server-only";
import { dictionaries } from "./i18n";
import type { Locale } from "./types";

// The site is Spanish-only by request of KOVA. The English dictionary in
// i18n.ts is kept so a language switch can be re-enabled later.
export async function getLocale(): Promise<Locale> {
  return "es";
}

export async function getDict() {
  return { locale: "es" as Locale, t: dictionaries.es };
}
