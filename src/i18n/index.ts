import { en } from "./en";
import { es } from "./es";

export type Lang = "en" | "es";
export type Translations = typeof en;

export const translations: Record<Lang, Translations> = { en, es };

export function getTranslations(lang: Lang): Translations {
  return translations[lang] ?? translations.en;
}

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split("/");
  return first === "es" ? "es" : "en";
}
