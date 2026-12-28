import type { Library } from "../core/exercises";
import { LANGS } from "../core/types";
import type { Bridge, Cloze, Dialogue, Guide, Hook, Lang, Level, Reading, Sentence, Unit, Word } from "../core/types";
import { BRIDGES } from "./bridges";
import { EXAMPLES, PUZZLES, SENTENCES, WORDS } from "./generated";
import { GUIDES } from "./guides";
import { DIALOGUES as FIRST_DIALOGUES } from "./dialogues";
import { HOOKS } from "./hooks";
import { IDIOMS, MORE_DIALOGUES, READINGS } from "./readings";
import { UNITS } from "./units";

export { CAN } from "./cando";
export { EXAMS } from "./exams";
export { FALSE_FRIENDS } from "./falseFriends";
export { TENSE_NOTES } from "./tenses";
export { VERBS } from "./verbs";
export { GUIDES, HOOKS, IDIOMS, PUZZLES, READINGS, SENTENCES, UNITS, WORDS };

const RANK: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const DIALOGUES: Dialogue[] = [...FIRST_DIALOGUES, ...MORE_DIALOGUES].sort((a, b) => RANK[a.level] - RANK[b.level]);
export const readingsById: Map<string, Reading> = new Map(READINGS.map((r) => [r.id, r]));
/** La primera lectura sin terminar en una lengua que no pase de ese nivel. */
export const nextReading = (lang: Lang, level: Level, heard: Record<string, Lang[]>): Reading | undefined =>
  READINGS.find((r) => RANK[r.level] <= RANK[level] && !heard[`read:${r.id}`]?.includes(lang));

export const wordsById: Map<string, Word> = new Map(WORDS.map((w) => [w.id, w]));
export const unitsById: Map<string, Unit> = new Map(UNITS.map((u) => [u.id, u]));
export const drillsById: Map<string, Cloze> = new Map(UNITS.flatMap((u) => u.drills.map((d) => [d.id, d] as const)));

/** Los puentes de terminación reciben sus palabras del léxico. */
export const bridges: Bridge[] = BRIDGES.map((b) =>
  b.kind === "ending" ? { ...b, words: WORDS.filter((w) => w.ending === b.id).map((w) => w.id) } : b
);
export const bridgesById: Map<string, Bridge> = new Map(bridges.map((b) => [b.id, b]));

export const bridgesOf = (wordId: string): Bridge[] => bridges.filter((b) => b.words.includes(wordId));
export const examplesOf = (wordId: string): Sentence[] => (EXAMPLES[wordId] ?? []).map((i) => SENTENCES[i]!);

const forms = new Map<string, number>();
for (const w of WORDS) for (const l of LANGS) forms.set(`${l}:${w.forms[l].full}`, (forms.get(`${l}:${w.forms[l].full}`) ?? 0) + 1);
/** «Contar» puede ser contar una historia o contar dinero: a solas no se sabe cuál se pregunta. */
export const isVague = (w: Word, lang: Lang): boolean => (forms.get(`${lang}:${w.forms[lang].full}`) ?? 0) > 1;

export const guidesById: Map<string, Guide> = new Map(GUIDES.map((g) => [g.id, g]));

const hooks = new Map<string, Hook[]>();
for (const h of HOOKS) hooks.set(h.word, [...(hooks.get(h.word) ?? []), h]);
/** Ganchos de una palabra en las lenguas que interesen, sin repetir los que sirven para dos. */
export const hooksOf = (wordId: string, langs: readonly Lang[]): Hook[] => (hooks.get(wordId) ?? []).filter((h) => h.langs.some((l) => langs.includes(l)));

export const library: Library = { words: wordsById, pool: WORDS, drills: drillsById };
