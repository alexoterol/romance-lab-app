/**
 * Compara lo que entendió el teléfono con la frase que se estaba leyendo.
 *
 * Mide una cosa concreta: si un reconocedor que espera a un nativo distingue cada
 * palabra. Sirve para saber si a uno le entenderían, pero no es una nota de acento,
 * y la app no debe decir que lo sea. Además adivina por el contexto: perdona más en
 * las frases largas que en las cortas.
 */
import { readings } from "./digits";
import { soundKey } from "./sounds";
import { distance } from "./text";
import type { Lang } from "./types";

/** ok: la escribió, o una que suena igual. near: algo parecido. lost: no está. */
export type Mark = "ok" | "near" | "lost";
/** 2, entera; 1, casi; 0, no se entendió. */
export type Clarity = 0 | 1 | 2;
export interface Understood {
  /** Tal como está escrita, con su puntuación. Un signo suelto no lleva marca. */
  words: { text: string; mark: Mark | null }[];
  score: number;
  clarity: Clarity;
  /** Lo que escribió el teléfono. */
  heard: string;
}

/** Por debajo, la frase no llegó. */
const HALF = 0.5;
/** Cuánto se tienen que parecer dos claves para darla por «casi». */
const ALIKE = 0.6;

/** «J'ai» se oye en dos trozos, y «habites-tu» también. */
interface Bit { key: string; word: number }
const NOT_WORD = /[^\p{L}\p{M}\d]+/gu;
const bitsOf = (words: readonly string[], lang: Lang): Bit[] =>
  words.flatMap((x, word) => x.toLowerCase().split(NOT_WORD).map((y) => ({ key: soundKey(y, lang), word })).filter((b) => b.key));
export const wordsOf = (s: string): string[] => s.split(/\s+/).filter(Boolean);

/**
 * El mejor encaje de la frase con una transcripción, trozo a trozo. Además de
 * emparejar y saltar, junta: el teléfono corta las palabras por otro sitio, y
 * «l'ho» puede volver como «lo», y «veo» como «ve o».
 */
function align(want: readonly string[], got: readonly string[]): Mark[] {
  const n = want.length;
  const m = got.length;
  const best = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const pair = (i: number, j: number): number => {
    const a = want[i]!;
    const b = got[j]!;
    if (a === b) return 1;
    const alike = 1 - distance(a, b) / Math.max(a.length, b.length);
    return alike >= ALIKE ? alike / 2 : 0;
  };
  const two = (i: number, j: number) => i + 1 < n && want[i]! + want[i + 1]! === got[j];
  const split = (i: number, j: number) => j + 1 < m && got[j]! + got[j + 1]! === want[i];
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) {
      let v = Math.max(best[i + 1]![j]!, best[i]![j + 1]!, best[i + 1]![j + 1]! + pair(i, j));
      if (two(i, j)) v = Math.max(v, best[i + 2]![j + 1]! + 2);
      if (split(i, j)) v = Math.max(v, best[i + 1]![j + 2]! + 1);
      best[i]![j] = v;
    }
  const out = new Array<Mark>(n).fill("lost");
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    const v = best[i]![j]!;
    if (two(i, j) && v === best[i + 2]![j + 1]! + 2) { out[i] = out[i + 1] = "ok"; i += 2; j++; }
    else if (split(i, j) && v === best[i + 1]![j + 2]! + 1) { out[i++] = "ok"; j += 2; }
    else if (pair(i, j) > 0 && v === best[i + 1]![j + 1]! + pair(i, j)) { out[i] = want[i] === got[j] ? "ok" : "near"; i++; j++; }
    else if (v === best[i]![j + 1]!) j++;
    else i++;
  }
  return out;
}

const WORTH: Record<Mark, number> = { ok: 1, near: 0.5, lost: 0 };
const total = (marks: readonly Mark[]) => marks.reduce((a, x) => a + WORTH[x], 0);

/** `guesses` van de más a menos probable. Las siguientes suben una perdida a «casi», nunca a buena. */
export function understood(sentence: string, guesses: readonly string[], lang: Lang): Understood {
  const words = wordsOf(sentence);
  const bits = bitsOf(words, lang);
  // Una cifra en la frase se lee igual que en lo entendido.
  const spell = words.map((x) => readings(x, lang)[0]!);
  const want = /\d/.test(sentence) ? bitsOf(spell, lang) : bits;
  const keys = want.map((b) => b.key);
  const fit = (guess: string) =>
    readings(guess, lang).map((x) => align(keys, bitsOf(wordsOf(x), lang).map((b) => b.key))).reduce((a, b) => (total(b) > total(a) ? b : a));
  const marks = fit(guesses[0] ?? "");
  for (const g of guesses.slice(1)) fit(g).forEach((x, i) => { if (marks[i] === "lost" && x !== "lost") marks[i] = "near"; });
  const score = marks.length ? total(marks) / marks.length : 0;
  const clear = marks.length > 0 && marks.every((x) => x === "ok");
  return {
    // Una palabra vale lo que su trozo peor.
    words: words.map((text, w) => {
      const own = marks.filter((_, i) => want[i]!.word === w);
      return { text, mark: own.length ? own.reduce((a, b) => (WORTH[b] < WORTH[a] ? b : a)) : null };
    }),
    score,
    clarity: clear ? 2 : score >= HALF ? 1 : 0,
    heard: (guesses[0] ?? "").trim(),
  };
}
export const missed = (u: Understood): number[] => u.words.flatMap((x, i) => (x.mark === "near" || x.mark === "lost" ? [i] : []));
/** La palabra sin su puntuación, para decirla sola. */
export const bare = (x: string) => x.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
