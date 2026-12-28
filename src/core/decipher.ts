/**
 * «Descifra»: una frase al día en una lengua hermana. Se entiende por lo que ya
 * se sabe, y eso es lo que la app quiere enseñar.
 */
import { formOf, shuffle, type Random } from "./exercises";
import type { Settings } from "./state";
import { distance, stripAccents, tidy } from "./text";
import { LANGS, type Lang, type Sentence, type Word } from "./types";

/** Frase y palabras que se preguntan de ella. */
export interface Puzzle { s: number; words: string[] }

/** Las que se saben sin mirar no tienen gracia. */
const DULL = new Set("y o el la no sí muy más a de en con por para que qué también tú yo él ella nosotros ustedes ellos este ese aquí allí todo cada pero ya hoy bien mal así solo dos tres cuatro cinco".split(" "));
/** Palabras sueltas, con el apóstrofo de «l'acqua» aparte. */
export const tokens = (x: string): string[] => tidy(x).replace(/(\p{L}')(?=\p{L})/gu, "$1 ").split(" ").filter(Boolean);

/** La palabra tal como sale en la frase, aunque vaya en plural o en femenino. */
export function shownIn(w: Word, lang: Lang, cut: string[]): string | undefined {
  const k = tidy(w.forms[lang].bare);
  if (cut.includes(k)) return k;
  if ((w.pos !== "n" && w.pos !== "adj") || k.length < 5 || k.includes(" ")) return undefined;
  const stem = k.slice(0, -1);
  return cut.find((x) => x.startsWith(stem) && Math.abs(x.length - k.length) <= 2);
}

/** Busca frases con tres palabras o más que se reconozcan en las cuatro lenguas. Se calcula al preparar el contenido. */
export function findPuzzles(sentences: Sentence[], words: Word[]): Puzzle[] {
  const good = words.filter((w) => w.pos !== "num" && !DULL.has(w.forms.es.bare));
  // «El marido cocina»: aquí cocina es un verbo, y preguntar por la habitación sería trampa.
  const verbs = words.filter((w) => w.pos === "v").map((w) => w.forms.es.bare);
  const twins = new Set(good.filter((w) => w.pos !== "v" && w.forms.es.bare.length > 3 && verbs.some((v) => v.slice(0, -2) === w.forms.es.bare.slice(0, -1))).map((w) => w.id));
  const before = /^(el|la|los|las|un|una|del|al|de|en|mi|tu|su|este|esta|otro|otra|buen|gran|con|sin)$/;
  const out: Puzzle[] = [];
  sentences.forEach((x, s) => {
    const cut = Object.fromEntries(LANGS.map((l) => [l, tokens(x[l])])) as Record<Lang, string[]>;
    if (LANGS.some((l) => cut[l].length > 14)) return;
    // Dos sentidos de la misma palabra darían la misma pregunta dos veces.
    const seen = new Set<string>();
    const hit = good.filter((w) => {
      const all = LANGS.map((l) => shownIn(w, l, cut[l]));
      if (all.some((y) => !y) || seen.has(all[0]!)) return false;
      if (twins.has(w.id) && !before.test(cut.es[cut.es.indexOf(all[0]!) - 1] ?? "")) return false;
      seen.add(all[0]!);
      return true;
    });
    if (hit.length >= 3) out.push({ s, words: hit.slice(0, 7).map((w) => w.id) });
  });
  return out;
}

const days = (day: string) => { const [y, m, d] = day.split("-").map(Number) as [number, number, number]; return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
/** El primer «Descifra», para poder numerarlos. */
const FIRST = days("2026-12-27");

/** Las palabras de una frase que hay que deducir: las que se escriben igual en la lengua de uno no tienen misterio. */
export function riddles(p: Puzzle, lang: Lang, from: Lang | null, words: Map<string, Word>): Word[] {
  const flat = (w: Word, l: Lang) => stripAccents(w.forms[l].bare.toLowerCase());
  return p.words.map((id) => words.get(id)).filter((w): w is Word => !!w && (!from || flat(w, lang) !== flat(w, from))).slice(0, 5);
}

export interface Daily { n: number; puzzle: Puzzle; lang: Lang }
const pools = new Map<string, Puzzle[]>();
/** La frase de un día. Todo el mundo que hable lo mismo tiene la misma, para poder compararse. */
export function dailyPuzzle(all: Puzzle[], day: string, st: Pick<Settings, "knows" | "learning">, words: Map<string, Word>): Daily {
  const d = days(day);
  const free = LANGS.filter((l) => !st.knows.includes(l));
  // Con una lengua que ni sabe ni estudia, mejor: ahí se nota más lo que ya entiende.
  const fresh = free.filter((l) => !st.learning.includes(l));
  const langs = fresh.length ? fresh : free.length ? free : LANGS;
  const n = Math.max(0, d - FIRST);
  const lang = langs[n % langs.length]!;
  const from = st.knows.find((l) => l !== lang) ?? null;
  const key = `${lang}${from}`;
  let pool = pools.get(key);
  if (!pool) pools.set(key, (pool = all.filter((p) => riddles(p, lang, from, words).length >= 3)));
  // Un paso que no comparte divisores con el total recorre todas antes de repetir.
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = 37;
  while (gcd(step, pool.length) !== 1) step++;
  return { n: n + 1, puzzle: pool[(Math.floor(n / langs.length) * step) % pool.length]!, lang };
}

export interface Ask { word: Word; /** Lo que se ve en la frase. */ shown: string; options: string[]; answer: string }

/** Tres significados por palabra. Uno de los falsos es el que más se le parece por escrito. */
export function askAbout(p: Puzzle, lang: Lang, from: Lang | null, words: Map<string, Word>, pool: Word[], st: Settings, sentence: Sentence, rnd: Random = Math.random): Ask[] {
  const mean = (w: Word) => (from ? formOf(w, from, st).full : st.ui === "en" ? w.en : w.forms.es.full);
  const order = tokens(sentence[lang]);
  const asks = riddles(p, lang, from, words).map((word): Ask & { at: number } => {
    const shown = shownIn(word, lang, order) ?? word.forms[lang].bare;
    const answer = mean(word);
    const others = pool.filter((w) => w.id !== word.id && w.pos === word.pos && mean(w) !== answer && w.forms[lang].bare !== word.forms[lang].bare);
    const flat = stripAccents(word.forms[lang].bare.toLowerCase());
    const alike = from
      ? [...others].map((w) => ({ w, d: distance(stripAccents(w.forms[from].bare.toLowerCase()), flat) / Math.max(4, flat.length) })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.w)
      : [];
    const picked = [...shuffle(alike, rnd).slice(0, 1), ...shuffle(others.filter((w) => w.theme === word.theme), rnd), ...shuffle(others, rnd)];
    const wrong: string[] = [];
    for (const w of picked) { const m = mean(w); if (wrong.length < 2 && !wrong.includes(m)) wrong.push(m); }
    return { word, shown, answer, options: shuffle([answer, ...wrong], rnd), at: order.indexOf(shown) };
  });
  return asks.sort((a, b) => a.at - b.at);
}

export const SQUARE: Record<string, string> = { "2": "🟩", "1": "🟨", "0": "🟥" };
/** Lo que se comparte: el resultado, sin la frase, para no estropeársela a nadie. */
export const squares = (marks: string): string => [...marks].map((x) => SQUARE[x] ?? "").join("");
