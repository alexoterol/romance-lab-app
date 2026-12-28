/**
 * Cómo se guarda el estado en el aparato.
 *
 * AsyncStorage en Android no lee filas de más de 2 MB, y con miles de tarjetas
 * un solo texto acabaría pasándose. Por eso van compactas y repartidas en
 * cajones, y cada respuesta reescribe solo el suyo.
 */
import { packCard, unpackCard, type Card, type PackedCard } from "./srs";
import { parseBackup, type AppState, type MyCard, type MyDeck } from "./state";

/** La misma clave que usaba la 0.3, para que nadie pierda su progreso al actualizar. */
export const MAIN = "romanica:v2";
const SHARDS = 32;
const shardKey = (n: number) => `${MAIN}:c${n}`;
const deckKey = (id: string) => `${MAIN}:d:${id}`;
/** Un mazo de Anki puede ser enorme: se corta para que ninguna fila pase de 2 MB, ni con acentos. */
const PART = 700_000;
const partKey = (id: string, n: number) => `${deckKey(id)}:${n}`;
type Stored = Omit<MyDeck, "cards"> & { cards?: MyCard[]; parts?: number };

function split(d: MyDeck): [string, string][] {
  const parts: string[] = [];
  let now: string[] = [];
  let size = 0;
  for (const c of d.cards) {
    const t = JSON.stringify(c);
    if (size + t.length > PART && now.length) { parts.push(`[${now.join(",")}]`); now = []; size = 0; }
    now.push(t);
    size += t.length + 1;
  }
  parts.push(`[${now.join(",")}]`);
  const { cards: _c, ...head } = d;
  return [[deckKey(d.id), JSON.stringify({ ...head, parts: parts.length })], ...parts.map((t, i): [string, string] => [partKey(d.id, i), t])];
}
/** Cuántos trozos ocupa ya un mazo, para borrar los que sobren. */
const partsOf = (d: MyDeck) => split(d).slice(1).map(([k]) => k);

const shardOf = (id: string) => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % SHARDS;
};

/** Lo que hay que escribir y borrar para pasar de lo último guardado a `next`. */
export function diff(prev: AppState | null, next: AppState): { set: [string, string][]; remove: string[] } {
  const dirty = new Set<number>();
  if (!prev) for (let i = 0; i < SHARDS; i++) dirty.add(i);
  else if (prev.cards !== next.cards) {
    for (const id in next.cards) if (prev.cards[id] !== next.cards[id]) dirty.add(shardOf(id));
    for (const id in prev.cards) if (!next.cards[id]) dirty.add(shardOf(id));
  }
  const set: [string, string][] = [];
  if (dirty.size) {
    const box: Record<number, Record<string, PackedCard>> = {};
    for (const n of dirty) box[n] = {};
    for (const id in next.cards) {
      const b = box[shardOf(id)];
      if (b) b[id] = packCard(next.cards[id]!);
    }
    for (const n of dirty) set.push([shardKey(n), JSON.stringify(box[n])]);
  }
  const remove: string[] = [];
  for (const d of next.mine) {
    const was = prev?.mine.find((x) => x.id === d.id);
    if (was === d) continue;
    const rows = split(d);
    set.push(...rows);
    if (was) remove.push(...partsOf(was).filter((k) => !rows.some(([r]) => r === k)));
  }
  for (const d of prev?.mine ?? []) if (!next.mine.some((x) => x.id === d.id)) remove.push(deckKey(d.id), ...partsOf(d));
  const { cards: _c, mine, ...rest } = next;
  set.push([MAIN, JSON.stringify({ ...rest, split: true, decks: mine.map((d) => d.id) })]);
  return { set, remove };
}

type Read = (keys: string[]) => Promise<Record<string, string | null>>;

/** Abre lo guardado por esta versión o por la 0.3, que lo tenía todo en una clave. */
export async function open(read: Read): Promise<{ state: AppState; old: boolean } | null> {
  const main = (await read([MAIN]))[MAIN];
  if (!main) return null;
  const head = JSON.parse(main) as { split?: boolean; decks?: string[] } & Record<string, unknown>;
  if (!head.split) {
    const state = parseBackup(main);
    return state && { state, old: true };
  }
  const { split: _s, decks = [], ...rest } = head;
  const keys = [...Array.from({ length: SHARDS }, (_, i) => shardKey(i)), ...decks.map(deckKey)];
  let got = await read(keys);
  const cards: Record<string, Card> = {};
  // Un cajón o una tarjeta ilegibles no deben tirar los demás.
  const json = (k: string) => { try { return JSON.parse(got[k] ?? "null") as unknown; } catch { return null; } };
  for (let i = 0; i < SHARDS; i++)
    for (const [id, x] of Object.entries((json(shardKey(i)) ?? {}) as Record<string, PackedCard>)) {
      const c = Array.isArray(x) ? unpackCard(id, x) : null;
      if (c) cards[id] = c;
    }
  const heads = decks.map((id) => json(deckKey(id)) as Stored | null).filter((d) => !!d);
  const parts = heads.flatMap((d) => Array.from({ length: d.parts ?? 0 }, (_, i) => partKey(d.id, i)));
  if (parts.length) got = { ...got, ...(await read(parts)) };
  // La 0.4 guardaba cada mazo en una sola fila, con las tarjetas dentro.
  const mine = heads.map(({ parts: k, ...d }): MyDeck => ({ ...d, cards: k === undefined ? d.cards ?? [] : Array.from({ length: k }, (_, i) => (json(partKey(d.id, i)) as MyCard[] | null) ?? []).flat() }));
  const state = parseBackup(JSON.stringify({ ...rest, cards, mine }));
  return state && { state, old: false };
}

/** La copia para llevarse a otro aparato, con las tarjetas compactas. */
export const backup = (s: AppState): string => JSON.stringify({ ...s, cards: Object.fromEntries(Object.entries(s.cards).map(([id, c]) => [id, packCard(c)])) });
