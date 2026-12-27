import type { Library } from "../core/exercises";
import type { Bridge, Cloze, Sentence, Unit, Word } from "../core/types";
import { BRIDGES } from "./bridges";
import { EXAMPLES, SENTENCES, WORDS } from "./generated";
import { UNITS } from "./units";

export { DIALOGUES } from "./dialogues";
export { EXAMS } from "./exams";
export { FALSE_FRIENDS } from "./falseFriends";
export { VERBS } from "./verbs";
export { SENTENCES, UNITS, WORDS };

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

export const library: Library = { words: wordsById, pool: WORDS, drills: drillsById };
