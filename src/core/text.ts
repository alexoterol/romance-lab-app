import type { Lang, PerLang } from "./types";
import { LANGS } from "./types";

const MARKS = /[\u0300-\u036f]/g;
export const stripAccents = (s: string) =>
  s.normalize("NFD").replace(MARKS, "").replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/æ/g, "ae");

/** Minúsculas, espacios simples, apóstrofo recto, sin puntuación. */
export const tidy = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[.,;:!?¡¿«»"“”()]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/' /g, "'")
    .trim();

export function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(row[j - 1]! + 1, prev[j]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length]!;
}

export type Verdict =
  | { kind: "exact" }
  /** Bien, salvo una tilde. */
  | { kind: "accent" }
  /** La palabra está, falta el artículo o es otro. */
  | { kind: "article" }
  /** Una letra fuera de sitio. */
  | { kind: "typo" }
  /** Es la palabra correcta en otra de las cuatro lenguas. */
  | { kind: "sister"; lang: Lang }
  | { kind: "wrong" };

/**
 * Corrige una respuesta escrita. `forms` son las formas de la misma palabra en
 * las cuatro lenguas: así la app reconoce cuándo contestaste en italiano a una
 * pregunta de portugués, que es el error típico al aprender lenguas hermanas.
 */
export function check(input: string, target: Lang, forms: PerLang<{ full: string; bare: string }>, extra: string[] = []): Verdict {
  const got = tidy(input);
  const { full, bare } = forms[target];
  const goals = [full, ...extra].map(tidy);
  if (goals.includes(got)) return { kind: "exact" };
  if (!got) return { kind: "wrong" };
  const flat = stripAccents(got);
  const bareGoals = [bare, ...extra.map((x) => x.replace(/^(\S+\s|\S+')/, ""))].map(tidy);

  // Antes de perdonar una tilde o una letra, mira si es la forma de una hermana:
  // «notte» está a una letra de «noite», pero no es una errata.
  for (const l of LANGS) {
    if (l === target) continue;
    const sis = [tidy(forms[l].full), tidy(forms[l].bare)];
    if (sis.includes(got) && !bareGoals.includes(got)) return { kind: "sister", lang: l };
  }
  if (goals.some((g) => stripAccents(g) === flat)) return { kind: "accent" };
  const noArticle = got.replace(/^(el|la|los|las|o|a|os|as|il|lo|i|gli|le|les)\s+|^l'/, "");
  if (full !== bare && bareGoals.some((b) => b === noArticle || stripAccents(b) === stripAccents(noArticle))) return { kind: "article" };
  if (goals.some((g) => g.length >= 6 && distance(stripAccents(g), flat) === 1)) return { kind: "typo" };
  return { kind: "wrong" };
}

/** Parte una palabra en tres para resaltar el segmento del puente. */
export function split(word: string, pattern: string): [string, string, string] {
  const m = new RegExp(pattern, "i").exec(word);
  if (!m || !m[0]) return [word, "", ""];
  return [word.slice(0, m.index), m[0], word.slice(m.index + m[0].length)];
}
