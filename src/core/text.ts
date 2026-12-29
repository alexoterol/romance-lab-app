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
  /** Al elegir: la palabra sí, el artículo del otro género. */
  | { kind: "gender" }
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

/** Una palabra del dictado, ya comparada con la que se oyó. */
export interface Heard {
  /** La palabra tal como es, con su puntuación. Vacía si sobra. */
  want: string;
  /** Lo que se escribió. Vacío si falta. */
  got: string;
  mark: "ok" | "accent" | "wrong" | "missing" | "extra";
}

/**
 * Corrige un dictado palabra por palabra. Alinea lo escrito con lo dicho por el
 * camino que menos cambios pide, para que una palabra olvidada al principio no
 * haga fallar todas las demás.
 */
export function dictation(want: string, got: string): { words: Heard[]; right: number; total: number } {
  const cut = (s: string) => s.replace(/([’'])(?=\p{L})/gu, "$1 ").split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x));
  const a = cut(want);
  const b = cut(got);
  // «L'» y «l» son lo mismo para quien escribe sin apóstrofo.
  const key = (x: string) => tidy(x).replace(/'$/, "");
  const ka = a.map(key);
  const kb = b.map(key);
  const cost = (i: number, j: number) => {
    if (ka[i] === kb[j]) return 0;
    if (stripAccents(ka[i]!) === stripAccents(kb[j]!)) return 0.25;
    // Dos palabras que se parecen son la misma mal escrita; si no, una falta y otra sobra.
    return distance(stripAccents(ka[i]!), stripAccents(kb[j]!)) <= Math.max(1, Math.floor(ka[i]!.length / 2)) ? 1 : 1.9;
  };
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost(i - 1, j - 1));
  const words: Heard[] = [];
  let i = a.length;
  let j = b.length;
  while (i || j) {
    const c = i && j ? cost(i - 1, j - 1) : Infinity;
    if (i && j && Math.abs(d[i]![j]! - d[i - 1]![j - 1]! - c) < 1e-9) {
      words.push({ want: a[i - 1]!, got: b[j - 1]!, mark: c === 0 ? "ok" : c < 1 ? "accent" : "wrong" });
      i--; j--;
    } else if (i && Math.abs(d[i]![j]! - d[i - 1]![j]! - 1) < 1e-9) words.push({ want: a[--i]!, got: "", mark: "missing" });
    else words.push({ want: "", got: b[--j]!, mark: "extra" });
  }
  words.reverse();
  return { words, right: words.filter((x) => x.mark === "ok" || x.mark === "accent").length, total: a.length };
}

/** Resumen corto y estable de un texto. */
export function hash(t: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
