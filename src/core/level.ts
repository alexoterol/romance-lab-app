/** Pruebas sin corrección sobre la marcha: por dónde empezar, y si un nivel ya está. */
import { formOf, options, shuffle, type Random } from "./exercises";
import type { Settings } from "./state";
import type { Cloze, Lang, Level, Sentence, Text, Unit, Word } from "./types";

export type Question =
  | { kind: "cloze"; unit: string; lang: Lang; drill: Cloze; options: string[]; answer: string }
  | { kind: "word"; lang: Lang; word: Word; options: string[]; answer: string }
  /** Se oye, o se lee si no hay voz, y se elige qué significa. */
  | { kind: "hear"; lang: Lang; sentence: Sentence; options: Sentence[]; answer: Sentence };

export const LEVEL_ORDER: Level[] = ["A1", "A2", "B1", "B2"];
/** Aciertos con los que un tramo de cuatro se da por sabido. Con tres opciones, acertar tres al azar pasa una vez de cada nueve. */
const ENOUGH = 3;
export const PER_LEVEL = 4;

/** Cuatro huecos por nivel, repartidos entre sus unidades de la más fácil a la más difícil. */
export function placementAt(units: Unit[], level: Level, lang: Lang, rnd: Random = Math.random): Question[] {
  const mine = units.filter((u) => u.level === level);
  return Array.from({ length: PER_LEVEL }, (_, i) => {
    const u = mine[Math.floor(((i + 0.5) * mine.length) / PER_LEVEL)]!;
    const drill = shuffle(u.drills.filter((d) => d.lang === lang), rnd)[0]!;
    return { kind: "cloze", unit: u.id, lang, drill, options: shuffle(drill.options, rnd), answer: drill.answer };
  });
}

/**
 * Con las respuestas de un nivel, sigue subiendo o dice dónde empezar. Al no
 * pasar un nivel, se empieza en la unidad del primer fallo, para no repetir lo
 * que sí se sabía ni saltarse lo que no.
 */
export function placementNext(units: Unit[], level: Level, asked: Question[], right: boolean[]): { level: Level } | { start: string } | { all: true } {
  if (right.filter(Boolean).length >= ENOUGH) {
    const up = LEVEL_ORDER[LEVEL_ORDER.indexOf(level) + 1];
    return up ? { level: up } : { all: true };
  }
  const first = units.find((u) => u.level === level)!.id;
  const miss = asked[right.indexOf(false)];
  // Si falla ya la primera, no se sabe nada de las unidades de antes de ella: desde el principio del nivel.
  return { start: right[0] && miss?.kind === "cloze" ? miss.unit : first };
}

export const EXAM_PASS = 0.8;
/** Veinte preguntas de un nivel: gramática, palabras y frases de oído. */
export function exam(units: Unit[], pool: Word[], level: Level, lang: Lang, st: Settings, rnd: Random = Math.random): Question[] {
  const mine = units.filter((u) => u.level === level);
  // Un hueco por unidad y, hasta diez, otra vuelta con los que queden.
  const by = mine.map((u) => shuffle(u.drills.filter((d) => d.lang === lang), rnd).map((drill): Question => ({ kind: "cloze", unit: u.id, lang, drill, options: shuffle(drill.options, rnd), answer: drill.answer })));
  const clozes: Question[] = [];
  for (let i = 0; clozes.length < 10 && i < 3; i++) for (const list of shuffle(by, rnd)) if (list[i] && clozes.length < 10) clozes.push(list[i]!);
  const known = st.knows[0];
  const ids = new Set(mine.flatMap((u) => u.words));
  // Las que se escriben igual en la lengua que ya se habla no demuestran nada.
  const words = shuffle(pool.filter((w) => ids.has(w.id) && (!known || formOf(w, lang, st).bare !== formOf(w, known, st).bare)), rnd).slice(0, 6)
    .map((word): Question => ({ kind: "word", lang, word, options: options(word, lang, pool, st, rnd), answer: formOf(word, lang, st).full }));
  const fit = shuffle(mine.flatMap((u) => u.rows.flatMap((x) => [x.example, ...x.examples])).filter((x) => { const n = x[lang].split(" ").length; return n >= 4 && n <= 10; }), rnd);
  const hears = fit.slice(0, 4).map((x, i): Question => ({ kind: "hear", lang, sentence: x, answer: x, options: shuffle([x, fit[4 + i * 2]!, fit[5 + i * 2]!], rnd) }));
  return [...words.slice(0, 3), ...clozes.slice(0, 5), ...hears.slice(0, 2), ...words.slice(3), ...clozes.slice(5), ...hears.slice(2)];
}

/** Lo que se puede hacer con las unidades dadas, de la última a la primera. */
export const canDo = (units: Unit[], done: Record<string, Lang[]>, lang: Lang, can: Record<string, Text>): Text[] =>
  units.filter((u) => done[u.id]?.includes(lang)).map((u) => can[u.id]!).reverse();
