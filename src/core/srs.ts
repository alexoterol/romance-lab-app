/**
 * Repaso espaciado con FSRS (librería ts-fsrs), el mismo algoritmo que usa Anki.
 *
 * Cada tarjeta es una palabra EN UNA lengua. Olvidar «notte» no dice nada de
 * «nuit», así que cada una lleva su propia curva. Los pasos de minutos de FSRS
 * están desactivados: lo nuevo y lo fallado vuelve dentro de la misma sesión.
 */
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card as FsrsCard, type Grade } from "ts-fsrs";
import { LANGS, type Lang } from "./types";

export { Rating, State };
export type { Grade };

/** word, del léxico; drill, hueco de gramática; phrase, frase; own, palabra propia de una lengua; mine, de quien estudia. */
export type CardKind = "word" | "drill" | "phrase" | "own" | "mine";
/** «recall»: ves tu lengua y dices la otra. «read»: ves u oyes la otra y la entiendes. */
export type Dir = "recall" | "read";

export interface Card {
  /** "w:noche:pt" para palabras, "g:genero.d1" para huecos; con "r:" delante, la tarjeta de entender. */
  id: string;
  kind: CardKind;
  /** Id de la palabra, la frase o el hueco. */
  ref: string;
  lang: Lang;
  dir?: Dir;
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

/** Probabilidad de recordar a la que se programa el repaso. Más alta, más repasos. */
export const RETENTION = [0.85, 0.9, 0.95] as const;
const schedulers = new Map<number, ReturnType<typeof fsrs>>();
function scheduler(retention: number) {
  let s = schedulers.get(retention);
  if (!s) schedulers.set(retention, (s = fsrs(generatorParameters({ enable_fuzz: true, enable_short_term: false, request_retention: retention }))));
  return s;
}

const PREFIX: Record<CardKind, string> = { word: "w", drill: "g", phrase: "f", own: "o", mine: "m" };
export const cardId = (kind: CardKind, ref: string, lang: Lang, dir: Dir = "recall") =>
  `${dir === "read" ? "r:" : ""}${PREFIX[kind]}:${ref}${kind === "drill" ? "" : `:${lang}`}`;

export function newCard(kind: CardKind, ref: string, lang: Lang, now = new Date(), dir: Dir = "recall"): Card {
  return {
    id: cardId(kind, ref, lang, dir), kind, ref, lang, ...(dir === "read" ? { dir } : {}),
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

/** Días hasta el siguiente repaso con cada nota, para enseñarlos en los botones. */
export function preview(card: Card, now = new Date(), retention = 0.9): Record<Grade, number> {
  const s = scheduler(retention);
  const days = (g: Grade) => Math.max(1, Math.round((s.next(toFsrs(card), now, g).card.due.getTime() - now.getTime()) / 864e5));
  return { [Rating.Again]: days(Rating.Again), [Rating.Hard]: days(Rating.Hard), [Rating.Good]: days(Rating.Good), [Rating.Easy]: days(Rating.Easy) } as Record<Grade, number>;
}

export function grade(card: Card, rating: Grade, now = new Date(), retention = 0.9): Card {
  const { card: n } = scheduler(retention).next(toFsrs(card), now, rating);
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
  card.state === State.New ? 0 : scheduler(0.9).get_retrievability(toFsrs(card), now, false);

/** Una tarjeta está firme cuando aguantaría tres semanas sin repasarla. */
export const isSolid = (c: Card) => c.state === State.Review && c.stability >= 21;

/** Las que salen en «Repasar» con ejercicios. Las demás viven en los mazos. */
export const isExercise = (c: Card) => !c.dir && (c.kind === "word" || c.kind === "drill");
/** Fallada cuatro veces después de sabida: pide un gancho, no más repeticiones. */
export const isStubborn = (c: Card | undefined) => (c?.lapses ?? 0) >= 4;

// ── Guardado compacto ──────────────────────────────────────────────────────
/** [vence, última, estabilidad, dificultad, repasos, olvidos, estado, días, lengua si no está en el id]. Los tiempos, en minutos. */
export type PackedCard = (number | string)[];
const min = (iso: string) => Math.floor(Date.parse(iso) / 6e4);
const iso = (m: unknown) => new Date(Number(m) * 6e4).toISOString();
const KIND = Object.fromEntries(Object.entries(PREFIX).map(([k, v]) => [v, k])) as Record<string, CardKind>;

/** Una tarjeta ocupa unos 60 caracteres en vez de 220: con miles de ellas, Android lo agradece. */
export const packCard = (c: Card): PackedCard => [
  min(c.due), c.last ? min(c.last) : 0,
  // Una tarjeta vieja puede traer algún campo vacío: con un cero se conserva; con un nulo se perdería al abrir.
  ...[c.stability, c.difficulty, c.reps, c.lapses, c.state, c.scheduled].map((n) => (Number.isFinite(n) ? Number(n.toFixed(3)) : 0)),
  ...(c.kind === "drill" ? [c.lang] : []),
];

/** Lo que no se entienda devuelve null. */
export function unpackCard(id: string, x: PackedCard): Card | null {
  const m = /^(r:)?([wgfom]):(.+)$/.exec(id);
  if (!m) return null;
  const kind = KIND[m[2]!]!;
  const cut = m[3]!.lastIndexOf(":");
  const [ref, lang] = kind === "drill" ? [m[3]!, x[8]] : [m[3]!.slice(0, cut), m[3]!.slice(cut + 1)];
  if (!ref || !(LANGS as readonly unknown[]).includes(lang) || x.length < 8 || x.slice(0, 8).some((n) => typeof n !== "number" || !Number.isFinite(n))) return null;
  return {
    id, kind, ref, lang: lang as Lang, ...(m[1] ? { dir: "read" as const } : {}),
    due: iso(x[0]), ...(x[1] ? { last: iso(x[1]) } : {}), stability: x[2] as number, difficulty: x[3] as number,
    reps: x[4] as number, lapses: x[5] as number, state: x[6] as number, scheduled: x[7] as number,
  };
}
