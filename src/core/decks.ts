/**
 * Los mazos: tarjetas de dos caras con las reglas que hacen que Anki funcione.
 *
 * - Lo nuevo se recuerda dos veces en la misma sesión antes de pasar al calendario.
 * - Lo fallado vuelve al cabo de unas pocas tarjetas, no enseguida.
 * - Las dos caras de una misma palabra nunca salen el mismo día: una regalaría la otra.
 * - Primero se aprende a entender y después a decir.
 * - Con mucho atrasado no se estrena nada: antes se paga la deuda.
 */
import { spread } from "./exercises";
import { cardId, isStubborn, newCard, preview, Rating, State, type Card, type CardKind, type Dir, type Grade } from "./srs";
import { buried, isDue, type AppState, type Settings } from "./state";
import type { Lang, Level, Rich } from "./types";

/** Lo que hay en una tarjeta, sea cual sea su origen. */
export interface DeckItem {
  kind: CardKind;
  ref: string;
  lang: Lang;
  level: Level;
  theme: string;
  /** En la lengua que se estudia. */
  target: string;
  /** En la que ya se sabe. */
  gloss: string;
  /** Aclaración al darle la vuelta: el género cuando no se ve, la forma de otro país. */
  hint?: string;
  example?: { target: string; gloss: string };
  /** La cara que comparten dos tarjetas: ahí se enseña también la frase, para saber cuál es. */
  vague?: Dir[];
  /** Lo que ayuda a retenerla. */
  hooks?: Rich[];
  /** Grabaciones e imagen de un mazo de Anki, en la carpeta de ese mazo. */
  media?: { deck: string; audio?: string; exampleAudio?: string; image?: string };
  /** Solo tiene una cara de pregunta: los huecos. */
  one?: true;
}

export interface Flip {
  item: DeckItem;
  dir: Dir;
  card: Card;
  /** Estrenándose: hay que acertarla dos veces antes de que cuente. */
  learning: boolean;
  step: 0 | 1;
  missed: boolean;
}

export type Cards = AppState["cards"];
/** Vencidas que caben en una sesión. */
export const SITTING = 50;

export const dirsOf = (d: Settings["deckDir"]): Dir[] => (d === "both" ? ["read", "recall"] : [d]);
const keyOf = (x: DeckItem) => `${x.kind}:${x.ref}:${x.lang}`;
const idOf = (x: DeckItem, dir: Dir) => cardId(x.kind, x.ref, x.lang, dir);
const other = (d: Dir): Dir => (d === "read" ? "recall" : "read");
const flip = (item: DeckItem, dir: Dir, card: Card, learning: boolean): Flip => ({ item, dir, card, learning, step: 0, missed: false });

const facesOf = (x: DeckItem, dirs: Dir[]): Dir[] => (x.one ? ["read"] : dirs);

/** Lo vencido, de lo más antiguo a lo más nuevo, con una sola cara por palabra y día. */
function dueOf(items: DeckItem[], cards: Cards, dirs: Dir[], now: Date): Flip[] {
  const out: Flip[] = [];
  for (const x of items) {
    const ready = facesOf(x, dirs)
      .map((d) => [d, cards[idOf(x, d)]] as const)
      .filter(([d, c]) => c && isDue(c, now) && !buried(cards, idOf(x, d), now))
      .sort(([, a], [, b]) => Date.parse(a!.due) - Date.parse(b!.due))[0];
    if (ready) out.push(flip(x, ready[0], ready[1]!, false));
  }
  return out.sort((a, b) => Date.parse(a.card.due) - Date.parse(b.card.due));
}

/** La cara que toca estrenar, si toca alguna. */
function freshOf(x: DeckItem, cards: Cards, all: Dir[], now: Date): Flip | null {
  const dirs = facesOf(x, all);
  for (const d of dirs) {
    const c = cards[idOf(x, d)];
    if (c && c.state !== State.New) continue;
    const twin = cards[idOf(x, other(d))];
    if (buried(cards, idOf(x, d), now)) continue;
    // Decirla se estrena cuando entenderla ya aguanta unos días.
    if (dirs.length > 1 && d === "recall" && !(twin && twin.state !== State.New && twin.stability >= 3)) continue;
    return flip(x, d, c ?? newCard(x.kind, x.ref, x.lang, now, d), true);
  }
  return null;
}

export interface DeckCount {
  total: number;
  /** Con alguna de sus caras ya estudiada. */
  seen: number;
  due: number;
  fresh: number;
}

export function countDeck(items: DeckItem[], cards: Cards, dirs: Dir[], now = new Date()): DeckCount {
  const seen = items.filter((x) => facesOf(x, dirs).some((d) => (cards[idOf(x, d)]?.state ?? State.New) !== State.New)).length;
  return { total: items.length, seen, due: dueOf(items, cards, dirs, now).length, fresh: items.filter((x) => freshOf(x, cards, dirs, now)).length };
}

/** La sesión: lo vencido y las nuevas repartidas entre medias. */
export function buildDeck(items: DeckItem[], cards: Cards, dirs: Dir[], limitNew: number, now = new Date()): Flip[] {
  const due = dueOf(items, cards, dirs, now);
  const queue = spread(due.slice(0, SITTING), (f) => f.item.ref);
  const fresh: Flip[] = [];
  const busy = new Set(due.map((f) => keyOf(f.item)));
  if (due.length < SITTING)
    for (const x of items) {
      if (fresh.length >= limitNew) break;
      const f = busy.has(keyOf(x)) ? null : freshOf(x, cards, dirs, now);
      if (f) fresh.push(f);
    }
  if (!queue.length) return fresh;
  const every = Math.max(1, Math.floor(queue.length / (fresh.length || 1)));
  fresh.forEach((f, i) => queue.splice(Math.min(queue.length, (i + 1) * every + i), 0, f));
  return queue;
}

/** Cuántas tarjetas después vuelve lo que todavía no está. */
const BACK = { [Rating.Again]: 3, [Rating.Hard]: 5, [Rating.Good]: 8 } as Record<Grade, number>;

/**
 * Responde a la primera de la cola. Devuelve la cola siguiente y, si toca, la
 * nota para FSRS: una sola por tarjeta y sesión.
 */
export function answerFlip(queue: Flip[], rating: Grade): { queue: Flip[]; grade?: Grade } {
  const [head, ...rest] = queue;
  if (!head) return { queue };
  const back = (patch: Partial<Flip>) => {
    const q = [...rest];
    q.splice(Math.min(BACK[rating], q.length), 0, { ...head, ...patch });
    return q;
  };
  if (head.learning) {
    if (rating === Rating.Again) return { queue: back({ step: 0, missed: true }) };
    if (rating === Rating.Hard) return { queue: back({}) };
    if (rating === Rating.Good && head.step === 0) return { queue: back({ step: 1 }) };
    if (head.missed) return { queue: rest, grade: rating === Rating.Easy ? Rating.Good : Rating.Hard };
    return { queue: rest, grade: rating };
  }
  // Reaprender: la nota ya se puso al fallar.
  if (head.missed) return rating === Rating.Again || rating === Rating.Hard ? { queue: back({}) } : { queue: rest };
  if (rating === Rating.Again) return { queue: back({ missed: true }), grade: rating };
  return { queue: rest, grade: rating };
}

/** Lo que pasará con cada botón: días hasta verla otra vez, o null si vuelve en esta sesión. */
export function outlook(f: Flip, now: Date, retention: number): Record<Grade, number | null> {
  const days = preview(f.card, now, retention);
  const at = (g: Grade): number | null => {
    const r = answerFlip([f], g);
    if (r.queue.length) return null;
    // Al reaprender la nota ya está puesta: la fecha es la que tiene la tarjeta.
    return r.grade ? days[r.grade] : Math.max(1, Math.round((Date.parse(f.card.due) - now.getTime()) / 864e5));
  };
  return { [Rating.Again]: at(Rating.Again), [Rating.Hard]: at(Rating.Hard), [Rating.Good]: at(Rating.Good), [Rating.Easy]: at(Rating.Easy) } as Record<Grade, number | null>;
}

/** El repaso de todos los mazos a la vez. Una tarjeta cuyo contenido ya no existe se salta. */
export function flipsFor(due: Card[], items: DeckItem[]): Flip[] {
  const by = new Map(items.map((x) => [keyOf(x), x]));
  const all = due.map((c) => { const x = by.get(`${c.kind}:${c.ref}:${c.lang}`); return x && flip(x, c.dir ?? "recall", c, false); }).filter((f): f is Flip => !!f);
  return spread(all.slice(0, SITTING), (f) => f.item.ref);
}

export const stubbornOf = (items: DeckItem[], cards: Cards): DeckItem[] => items.filter((x) => isStubborn(cards[idOf(x, "read")]) || isStubborn(cards[idOf(x, "recall")]));

/** Alterna los temas: aprender seguidas diez frutas hace que se confundan entre sí. */
export function alternate(items: DeckItem[]): DeckItem[] {
  const by = new Map<string, DeckItem[]>();
  for (const x of items) by.set(x.theme, [...(by.get(x.theme) ?? []), x]);
  const groups = [...by.values()];
  const out: DeckItem[] = [];
  for (let i = 0; out.length < items.length; i++) for (const g of groups) if (g[i]) out.push(g[i]!);
  return out;
}
