/**
 * Repaso espaciado con FSRS (librería ts-fsrs).
 *
 * Cada tarjeta es una palabra EN UNA lengua. Olvidar «notte» no dice nada de
 * «nuit», así que cada una lleva su propia curva. Los pasos de minutos de FSRS
 * están desactivados: lo que fallas vuelve al final de la misma sesión.
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card as FsrsCard, type Grade } from "ts-fsrs";
import type { Lang } from "./types";

export { Rating, State };
export type { Grade };

export interface Card {
  /** "w:noche:pt" para palabras, "g:genero.d1" para huecos de gramática. */
  id: string;
  kind: "word" | "drill";
  /** Id de la palabra o del hueco. */
  ref: string;
  lang: Lang;
  /** Fechas en ISO para poder guardarlas tal cual. */
  due: string;
  last?: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: State;
  scheduled: number;
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, enable_short_term: false, request_retention: 0.9 }));

export const cardId = (kind: Card["kind"], ref: string, lang: Lang) => (kind === "word" ? `w:${ref}:${lang}` : `g:${ref}`);

export function newCard(kind: Card["kind"], ref: string, lang: Lang, now = new Date()): Card {
  return {
    id: cardId(kind, ref, lang), kind, ref, lang,
    due: now.toISOString(), stability: 0, difficulty: 0, reps: 0, lapses: 0, state: State.New, scheduled: 0,
  };
}

const toFsrs = (c: Card): FsrsCard => ({
  ...createEmptyCard(new Date(c.due)),
  stability: c.stability,
  difficulty: c.difficulty,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  scheduled_days: c.scheduled,
  ...(c.last ? { last_review: new Date(c.last) } : {}),
});

export function grade(card: Card, rating: Grade, now = new Date()): Card {
  const { card: n } = scheduler.next(toFsrs(card), now, rating);
  return {
    ...card,
    due: n.due.toISOString(),
    last: now.toISOString(),
    stability: n.stability,
    difficulty: n.difficulty,
    reps: n.reps,
    lapses: n.lapses,
    state: n.state,
    scheduled: n.scheduled_days,
  };
}

export const recall = (card: Card, now = new Date()): number =>
  card.state === State.New ? 0 : scheduler.get_retrievability(toFsrs(card), now, false);

/** Una tarjeta está firme cuando aguantaría tres semanas sin repasarla. */
export const isSolid = (c: Card) => c.state === State.Review && c.stability >= 21;
