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
  const text = t[ui] ?? TRANSLATIONS[hash(t.es)]?.[SIDE[ui]] ?? t.es;
  // En francés los signos dobles llevan un espacio delante, que no debe partir la línea.
  return ui === "fr" ? text.replace(/« | (?=[»:;?!])/g, (m) => m.replace(" ", "\u00a0")) : text;
}
