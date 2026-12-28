import { LANGS, type Lang } from "./types";

/**
 * Los textos largos citan formas de otras lenguas entre llaves: "{pt noite}".
 * `la` es latín, `en` inglés, `no` una forma incorrecta y `xx` cualquier otra cosa.
 */
export type Span =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "form"; lang: Lang; text: string }
  | { kind: "aside"; code: "la" | "en" | "no" | "xx"; text: string };

const MARK = /\{(es|pt|it|fr|la|en|no|xx) ([^{}]+)\}|\*\*([^*]+)\*\*/g;

export function parseRich(s: string): Span[] {
  const out: Span[] = [];
  let at = 0;
  for (const m of s.matchAll(MARK)) {
    if (m.index > at) out.push({ kind: "text", text: s.slice(at, m.index) });
    const code = m[1] as Lang | "la" | "en" | "no" | "xx" | undefined;
    if (!code) out.push({ kind: "bold", text: m[3]! });
    else if ((LANGS as readonly string[]).includes(code)) out.push({ kind: "form", lang: code as Lang, text: m[2]! });
    else out.push({ kind: "aside", code: code as "la", text: m[2]! });
    at = m.index + m[0].length;
  }
  if (at < s.length) out.push({ kind: "text", text: s.slice(at) });
  return out;
}

/** El mismo texto sin marcas, para lectores de pantalla y pruebas. */
export const plain = (s: string): string => parseRich(s).map((x) => x.text).join("");

/** ¿Interesa a quien estudia esta lengua? Sí, si la cita o si no cita ninguna que no sea español. */
export const concerns = (s: string, lang: Lang): boolean => {
  const cited = parseRich(s).flatMap((x) => (x.kind === "form" && x.lang !== "es" ? [x.lang] : []));
  return !cited.length || lang === "es" || cited.includes(lang);
};
