/**
 * Los textos en las cinco lenguas de la app. El español y el inglés van juntos
 * donde se usan; el portugués, el italiano y el francés, en content/traducciones,
 * buscados por el texto en español.
 */
import { hash } from "../core/text";
import type { Text, UiLang } from "../core/types";
import { TRANSLATIONS } from "./translations";

const SIDE = { pt: 0, it: 1, fr: 2 } as const;

/** Si falta la traducción, sale en español: se entiende mejor que el inglés desde cualquiera de las otras. */
export function textIn(t: Text, ui: UiLang): string {
  if (ui === "es" || ui === "en") return t[ui];
  return t[ui] ?? TRANSLATIONS[hash(t.es)]?.[SIDE[ui]] ?? t.es;
}
/** Hay textos largos que todavía no están traducidos: la app lo dice. */
export const isTranslated = (t: Text, ui: UiLang): boolean => ui === "es" || ui === "en" || t.es === t.en || !!t[ui] || !!TRANSLATIONS[hash(t.es)];
