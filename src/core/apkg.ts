/**
 * Abre los paquetes de Anki (.apkg y .colpkg) y los convierte en mazos propios.
 *
 * Hay tres formatos en circulación, y un paquete puede traer dos a la vez:
 * collection.anki2 (el de siempre, y el de los programas que generan mazos),
 * collection.anki21 (Anki 2.1) y collection.anki21b (el actual, comprimido con
 * zstd). Se usa siempre el más nuevo: en los paquetes actuales, el antiguo solo
 * lleva una nota que pide actualizar Anki.
 */
import { decompress } from "fzstd";
import { clean, unescape } from "./anki";
import { Database, type Value } from "./sqlite";
import { cardId, newCard, State, type Card, type Dir } from "./srs";
import type { MyCard, MyDeck } from "./state";
import type { Lang } from "./types";
import { listZip, readEntry, type Entry, type Source } from "./zip";

export interface NoteType { id: number; name: string; cloze: boolean; fields: string[]; templates: { q: string; a: string }[] }
export interface AnkiCard { ord: number; deck: number; type: number; queue: number; due: number; ivl: number; ease: number; reps: number; lapses: number; memory?: { s: number; d: number } }
export interface AnkiNote { guid: string; type: number; fields: string[]; cards: AnkiCard[] }
export interface Package {
  decks: Map<number, string[]>;
  types: Map<number, NoteType>;
  notes: AnkiNote[];
  /** Nombre del archivo, tal como lo citan las notas, y dónde está en el zip. */
  media: Map<string, { entry: Entry; zstd: boolean }>;
  /** Día en que empezó la colección: las fechas de repaso se cuentan desde ahí. */
  start: number;
  studied: number;
}

const n = (v: Value | undefined) => (typeof v === "number" ? v : Number(v) || 0);
const s = (v: Value | undefined) => (typeof v === "string" ? v : v === null || v === undefined ? "" : String(v));

/** Lo justo de Protocol Buffers: número de campo y valor, sin esquema. */
function* proto(b: Uint8Array): Generator<[number, number | Uint8Array]> {
  let i = 0;
  const varint = () => { let v = 0; for (let k = 0; ; k++) { const c = b[i++] ?? 0; v += (c & 127) * 2 ** (7 * k); if (c < 128 || k > 8) return v; } };
  while (i < b.length) {
    const key = varint();
    const kind = key & 7;
    if (kind === 0) yield [Math.floor(key / 8), varint()];
    else if (kind === 2) { const l = varint(); yield [Math.floor(key / 8), b.subarray(i, i + l)]; i += l; }
    else if (kind === 1) i += 8;
    else if (kind === 5) i += 4;
    else return;
  }
}
const bytes = (v: number | Uint8Array) => (typeof v === "number" ? new Uint8Array() : v);

/** Lanza "zip" o "sqlite" si el archivo está dañado, "anki" si no es de Anki y "vacio" si no trae notas. */
export async function openPackage(src: Source): Promise<Package> {
  const zip = await listZip(src);
  const modern = zip.get("collection.anki21b");
  const file = modern ?? zip.get("collection.anki21") ?? zip.get("collection.anki2");
  if (!file) throw new Error("anki");
  const raw = await readEntry(src, file);
  const db = new Database(modern ? decompress(raw) : raw);
  const text = new TextDecoder();

  const decks: Package["decks"] = new Map();
  const types: Package["types"] = new Map();
  let start = 0;
  db.each("col", ["crt", "models", "decks"], ([crt, models, list]) => {
    start = n(crt);
    if (db.has("notetypes")) return;
    for (const d of Object.values(JSON.parse(s(list) || "{}") as Record<string, { id: number; name: string }>)) decks.set(Number(d.id), d.name.split("::"));
    for (const m of Object.values(JSON.parse(s(models) || "{}") as Record<string, { id: number; name: string; type: number; flds: { name: string; ord: number }[]; tmpls: { qfmt: string; afmt: string; ord: number }[] }>))
      types.set(Number(m.id), {
        id: Number(m.id), name: m.name, cloze: m.type === 1,
        fields: [...m.flds].sort((a, b) => a.ord - b.ord).map((f) => f.name),
        templates: [...m.tmpls].sort((a, b) => a.ord - b.ord).map((t) => ({ q: t.qfmt, a: t.afmt })),
      });
  });
  db.each("decks", ["id", "name"], ([id, name]) => decks.set(n(id), s(name).split("\x1f")));
  db.each("notetypes", ["id", "name", "config"], ([id, name, config]) => {
    let cloze = false;
    for (const [k, v] of proto(config as Uint8Array)) if (k === 1) cloze = v === 1;
    types.set(n(id), { id: n(id), name: s(name), cloze, fields: [], templates: [] });
  });
  db.each("fields", ["ntid", "ord", "name"], ([id, ord, name]) => { const t = types.get(n(id)); if (t) t.fields[n(ord)] = s(name); });
  db.each("templates", ["ntid", "ord", "config"], ([id, ord, config]) => {
    const t = { q: "", a: "" };
    for (const [k, v] of proto(config as Uint8Array)) { if (k === 1) t.q = text.decode(bytes(v)); if (k === 2) t.a = text.decode(bytes(v)); }
    const type = types.get(n(id));
    if (type) type.templates[n(ord)] = t;
  });

  const byId = new Map<number, AnkiNote>();
  db.each("notes", ["id", "guid", "mid", "flds"], ([id, guid, mid, flds]) => byId.set(n(id), { guid: s(guid), type: n(mid), fields: s(flds).split("\x1f"), cards: [] }));
  let studied = 0;
  db.each("cards", ["nid", "did", "ord", "type", "queue", "due", "ivl", "factor", "reps", "lapses", "odue", "odid", "data"], (c) => {
    const note = byId.get(n(c[0]));
    if (!note) return;
    // En un mazo filtrado, el mazo y la fecha de verdad están guardados aparte.
    const away = n(c[11]);
    const card: AnkiCard = { ord: n(c[2]), deck: away || n(c[1]), type: n(c[3]), queue: n(c[4]), due: away && n(c[10]) ? n(c[10]) : n(c[5]), ivl: n(c[6]), ease: n(c[7]) / 1000, reps: n(c[8]), lapses: n(c[9]) };
    try {
      const m = JSON.parse(s(c[12]) || "{}") as { s?: number; d?: number };
      if (m.s && m.d) card.memory = { s: m.s, d: m.d };
    } catch { /* Los programas que generan mazos ponen aquí cualquier cosa. */ }
    if (card.type >= 2) studied++;
    note.cards.push(card);
  });
  const notes = [...byId.values()].filter((x) => x.cards.length && types.has(x.type));
  if (!notes.length) throw new Error("vacio");
  for (const x of notes) x.cards.sort((a, b) => a.ord - b.ord);

  return { decks, types, notes, media: await listMedia(src, zip, !!modern), start, studied };
}

async function listMedia(src: Source, zip: Map<string, Entry>, modern: boolean): Promise<Package["media"]> {
  const out: Package["media"] = new Map();
  const list = zip.get("media");
  if (!list) return out;
  const raw = await readEntry(src, list);
  const add = (name: string, key: string) => { const entry = zip.get(key); if (name && entry) out.set(name.normalize("NFC"), { entry, zstd: modern }); };
  const text = new TextDecoder();
  if (!modern) {
    try { for (const [k, name] of Object.entries(JSON.parse(text.decode(raw)) as Record<string, string>)) add(name, k); } catch { /* Sin lista no hay audios, pero sí mazo. */ }
    return out;
  }
  let i = 0;
  for (const [k, v] of proto(decompress(raw))) {
    if (k !== 1) continue;
    let name = "";
    let key = String(i++);
    for (const [f, x] of proto(bytes(v))) { if (f === 1) name = text.decode(bytes(x)); if (f === 255) key = String(x); }
    add(name, key);
  }
  return out;
}

export async function readMedia(src: Source, m: { entry: Entry; zstd: boolean }): Promise<Uint8Array> {
  const raw = await readEntry(src, m.entry);
  return m.zstd ? decompress(raw) : raw;
}

// ── De campos con HTML a texto, sonidos e imágenes ─────────────────────────

export interface Piece { text: string; sounds: string[]; images: string[] }
export function piece(html: string): Piece {
  const sounds = [...html.matchAll(/\[sound:([^\]]+)\]/g)].map((m) => unescape(m[1]!).trim());
  const images = [...html.matchAll(/<img[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map((m) => unescape(m[1] ?? m[2] ?? m[3] ?? "").trim()).filter((x) => x && !/^(https?|data):/i.test(x));
  return { text: clean(html, true), sounds, images };
}

/** Los campos que enseña una plantilla, por orden de aparición. */
function shown(template: string, fields: string[]): number[] {
  const out: number[] = [];
  for (const m of template.matchAll(/\{\{([^{}]+)\}\}/g)) {
    const x = m[1]!.trim();
    if (/^[#^/!]/.test(x)) continue;
    const i = fields.indexOf(x.split(":").pop()!.trim());
    if (i >= 0 && !out.includes(i)) out.push(i);
  }
  return out;
}

// ── Qué campo es cada cosa ─────────────────────────────────────────────────

/** Posición del campo que hace cada papel. */
export interface Roles { front?: number; back?: number; example?: number; exampleBack?: number; audio?: number; exampleAudio?: number; image?: number }
export type Guess = (text: string) => Lang | "en" | null;

interface FieldStats { i: number; filled: number; words: number; lang: Lang | "en" | null; sound: number; image: number; plain: boolean }

function look(type: NoteType, notes: AnkiNote[], guess: Guess): FieldStats[] {
  const step = Math.max(1, Math.floor(notes.length / 80));
  const sample = notes.filter((_, i) => i % step === 0).slice(0, 80);
  return type.fields.map((_, i) => {
    const ps = sample.map((x) => piece(x.fields[i] ?? ""));
    const texts = ps.map((p) => p.text).filter(Boolean);
    return {
      i,
      filled: texts.length / sample.length,
      words: texts.reduce((a, t) => a + t.split(/\s+/).length, 0) / (texts.length || 1),
      lang: guess(texts.join("\n")),
      sound: ps.filter((p) => p.sounds.length).length / sample.length,
      image: ps.filter((p) => p.images.length).length / sample.length,
      // Números de orden, transcripciones y casillas que se repiten («sustantivo») no son ninguna de las dos caras.
      plain: texts.filter((t) => /\p{L}/u.test(t) && !/^[/[].*[/\]]$/.test(t)).length > texts.length / 2 && new Set(texts).size > texts.length * 0.5,
    };
  });
}

/** La lengua que enseña el paquete: la que aparece y no se sabe ya, con preferencia por las que se estudian. */
export function guessLang(p: Package, guess: Guess, learning: Lang[], knows: Lang[]): Lang | null {
  const votes = new Map<Lang, number>();
  for (const type of p.types.values()) {
    const notes = p.notes.filter((x) => x.type === type.id);
    if (!notes.length) continue;
    for (const f of look(type, notes, guess)) if (f.lang && f.lang !== "en" && f.plain) votes.set(f.lang, (votes.get(f.lang) ?? 0) + notes.length * f.filled);
  }
  const list = [...votes].filter(([, v]) => v >= Math.max(...votes.values()) / 10).map(([l]) => l);
  return list.find((l) => learning.includes(l) && !knows.includes(l)) ?? list.find((l) => !knows.includes(l)) ?? list.find((l) => learning.includes(l)) ?? list[0] ?? null;
}

/**
 * Propone los papeles mirando dos cosas: qué campos enseñan las plantillas en
 * cada cara y en qué lengua está lo que hay dentro. Los nombres no se miran,
 * porque cada autor pone los suyos en su idioma.
 */
export function guessRoles(type: NoteType, notes: AnkiNote[], lang: Lang, guess: Guess): Roles {
  const stats = look(type, notes, guess);
  const front = shown(type.templates[0]?.q ?? "", type.fields);
  const back = shown(type.templates[0]?.a ?? "", type.fields).filter((i) => !front.includes(i));
  const rank = (i: number) => (front.includes(i) ? 0 : back.includes(i) ? 1 : 2);
  const useful = stats.filter((f) => f.plain && f.filled > 0.2);
  const order = [...useful].sort((a, b) => rank(a.i) - rank(b.i) || a.i - b.i);
  const mine = order.filter((f) => f.lang === lang);
  const roles: Roles = {};

  if (type.cloze) {
    roles.front = front[0] ?? 0;
    roles.back = back.find((i) => useful.some((f) => f.i === i));
  } else {
    // La palabra es lo más corto que se enseña en esa lengua; lo largo es el ejemplo.
    const seen = mine.filter((f) => rank(f.i) < 2);
    const word = [...(seen.length ? seen : mine)].filter((f) => f.filled > 0.6).sort((a, b) => a.words - b.words || rank(a.i) - rank(b.i))[0] ?? seen[0] ?? mine[0];
    roles.front = word?.i ?? front.find((i) => useful.some((f) => f.i === i)) ?? order[0]?.i;
    const rest = order.filter((f) => f.i !== roles.front);
    const others = rest.filter((f) => f.lang !== lang);
    const gloss = others.filter((f) => rank(f.i) < 2 && f.lang && f.filled > 0.6).sort((a, b) => a.words - b.words || rank(a.i) - rank(b.i))[0] ?? others.find((f) => rank(f.i) < 2) ?? others[0] ?? rest[0];
    roles.back = gloss?.i;
    const example = mine.filter((f) => f.i !== roles.front && f.i !== roles.back && f.words >= 2.5).sort((a, b) => rank(a.i) - rank(b.i) || b.words - a.words)[0];
    if (example) {
      roles.example = example.i;
      const g = stats.find((f) => f.i === gloss?.i);
      roles.exampleBack = others.filter((f) => f.i !== roles.back && f.words >= 2 && f.lang && f.lang === g?.lang).sort((a, b) => rank(a.i) - rank(b.i) || b.words - a.words)[0]?.i;
    }
  }
  const sounds = stats.filter((f) => f.sound > 0.05).sort((a, b) => rank(a.i) - rank(b.i) || a.i - b.i);
  const own = sounds.find((f) => f.i === roles.front) ?? sounds.find((f) => f.i !== roles.example && f.i !== roles.back) ?? sounds.find((f) => f.i !== roles.example);
  roles.audio = own?.i;
  if (roles.example !== undefined) roles.exampleAudio = (sounds.find((f) => f.i === roles.example) ?? sounds.find((f) => f.i !== own?.i))?.i;
  roles.image = [...stats].filter((f) => f.image > 0.05).sort((a, b) => b.image - a.image)[0]?.i;
  for (const k of Object.keys(roles) as (keyof Roles)[]) if (roles[k] === undefined) delete roles[k];
  return roles;
}

// ── La conversión ──────────────────────────────────────────────────────────

/** Resumen corto y estable de un texto: el mismo archivo vuelve a caer en el mismo sitio al actualizar. */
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
const SOUND = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|3gp|mp4|webm)$/i;
const IMAGE = /\.(png|jpe?g|gif|webp|bmp)$/i;
/** El nombre con el que se guarda: sin espacios, acentos ni barras. */
export const mediaFile = (name: string) => hash(name) + (/\.\w{2,4}$/.exec(name)?.[0].toLowerCase() ?? "");

function cloze(text: string, k: number): { front: string; back: string; full: string } {
  const hidden: string[] = [];
  let front = text;
  let full = text;
  // De dentro afuera, porque un hueco puede llevar otro dentro.
  for (let i = 0; i < 5 && /\{\{c\d+::/.test(full); i++) {
    const at = /\{\{c(\d+)::((?:(?!\{\{c\d+::)[\s\S])*?)\}\}/g;
    front = front.replace(at, (_, num: string, body: string) => {
      const [answer, hint] = body.split("::");
      if (Number(num) !== k) return answer!;
      hidden.push(answer!);
      return `[${hint || "…"}]`;
    });
    full = full.replace(at, (_, _n: string, body: string) => body.split("::")[0]!);
  }
  return { front, back: hidden.join(", "), full };
}

export interface ImportOptions {
  lang: Lang;
  roles: Map<number, Roles>;
  /** Un mazo por cada submazo de Anki, o todo junto. */
  split: boolean;
  /** Nombre cuando va todo junto. */
  name: string;
  audio: boolean;
  images: boolean;
  progress: boolean;
}
export interface Imported {
  decks: MyDeck[];
  cards: Card[];
  /** Qué hay que copiar del zip, y a dónde. */
  files: { deck: string; file: string; name: string }[];
  /** Notas que no caben en una tarjeta de dos caras: sin texto en una de ellas. */
  skipped: number;
  suspended: number;
}

/** El mazo de aquí que corresponde a uno de Anki. Siempre el mismo, para poder actualizarlo. */
export const deckIdOf = (o: Pick<ImportOptions, "split" | "name">, did: number) => (o.split ? `a${did.toString(36)}` : `a${hash(o.name)}`);
/** Título de un submazo: el camino completo, para que «Unidad 1» no se confunda con otra. */
export const deckTitle = (path: string[]) => path.join(" / ");

/**
 * Dos paquetes distintos pueden llamarse igual, y el mazo «Default» de Anki
 * tiene siempre el mismo número. Si no comparten ninguna tarjeta con el que ya
 * hay, no son el mismo mazo: el nuevo entra aparte y no pisa nada.
 */
export function keepApart(r: Imported, mine: MyDeck[], stamp: string): Imported {
  const moved = new Map<string, string>();
  for (const d of r.decks) {
    // También los que entraron aparte otra vez, para ponerlos al día en su sitio.
    const family = mine.filter((m) => m.id === d.id || m.id.startsWith(`${d.id}-`));
    if (!family.length) continue;
    const ids = new Set(d.cards.map((c) => c.id));
    const same = family.find((m) => m.cards.some((c) => ids.has(c.id)));
    if (same?.id !== d.id) moved.set(d.id, same?.id ?? `${d.id}-${stamp}`);
  }
  if (!moved.size) return r;
  const to = (id: string) => moved.get(id) ?? id;
  return {
    ...r,
    decks: r.decks.map((d) => ({ ...d, id: to(d.id) })),
    files: r.files.map((f) => ({ ...f, deck: to(f.deck) })),
    cards: r.cards.map((c) => {
      const cut = c.ref.indexOf("/");
      const ref = `${to(c.ref.slice(0, cut))}${c.ref.slice(cut)}`;
      return ref === c.ref ? c : { ...c, ref, id: cardId(c.kind, ref, c.lang, c.dir) };
    }),
  };
}

export function convert(p: Package, o: ImportOptions, now = new Date()): Imported {
  const decks = new Map<string, MyDeck>();
  const cards: Card[] = [];
  const files = new Map<string, Imported["files"][number]>();
  const taken = new Set<string>();
  let skipped = 0;
  let suspended = 0;

  const media = (deck: string, names: string[], kind: RegExp, on: boolean): string | undefined => {
    if (!on) return undefined;
    for (const raw of names) {
      let name = raw.normalize("NFC");
      if (!p.media.has(name)) { try { name = decodeURIComponent(name).normalize("NFC"); } catch { /* No iba codificado. */ } }
      if (!p.media.has(name) || !kind.test(name)) continue;
      const file = mediaFile(name);
      files.set(`${deck}/${file}`, { deck, file, name });
      return file;
    }
    return undefined;
  };

  for (const note of p.notes) {
    const type = p.types.get(note.type)!;
    const r = o.roles.get(note.type);
    if (!r || r.front === undefined) { skipped++; continue; }
    if (o.progress && note.cards.every((c) => c.queue === -1)) { suspended++; continue; }
    const did = note.cards[0]!.deck;
    const path = p.decks.get(did) ?? ["Anki"];
    const id = deckIdOf(o, did);
    let deck = decks.get(id);
    if (!deck) decks.set(id, (deck = { id, name: o.split ? deckTitle(path) : o.name, lang: o.lang, cards: [] }));
    const at = (i: number | undefined) => piece(i === undefined ? "" : note.fields[i] ?? "");
    const key = hash(note.guid || note.fields.join("\x1f"));

    if (type.cloze) {
      const extra = at(r.back).text;
      const audio = media(id, [...at(r.front).sounds, ...at(r.audio).sounds], SOUND, o.audio);
      for (const c of note.cards) {
        const x = cloze(note.fields[r.front] ?? "", c.ord + 1);
        const front = clean(x.front, true);
        const back = clean(x.back, true);
        if (!front || !back) { skipped++; continue; }
        const card: MyCard = { id: `${key}-${c.ord}`, front, back, one: true, example: clean(x.full, true), ...(extra ? { exampleBack: extra } : {}), ...(audio ? { exampleAudio: audio } : {}) };
        deck.cards.push(card);
        const done = o.progress && progress(p, c, card.id, deck, "read", now);
        if (done) cards.push(done);
      }
      continue;
    }

    const front = at(r.front);
    const back = at(r.back);
    const image = media(id, [...at(r.image).images, ...back.images, ...front.images], IMAGE, o.images);
    if (!front.text || (!back.text && !image)) { skipped++; continue; }
    const example = at(r.example).text;
    const exampleBack = example ? at(r.exampleBack).text : "";
    const audio = media(id, [...at(r.audio).sounds, ...front.sounds], SOUND, o.audio);
    const exampleAudio = example ? media(id, at(r.exampleAudio).sounds, SOUND, o.audio) : undefined;
    const card: MyCard = {
      id: key, front: front.text, back: back.text,
      ...(example ? { example } : {}), ...(exampleBack ? { exampleBack } : {}),
      ...(audio ? { audio } : {}), ...(exampleAudio ? { exampleAudio } : {}), ...(image ? { image } : {}),
    };
    deck.cards.push(card);
    if (!o.progress) continue;
    for (const c of note.cards) {
      const q = shown(type.templates[c.ord]?.q ?? "", type.fields);
      // La plantilla que pregunta por el significado es la cara de decir.
      const dir: Dir = q.includes(r.front) || r.back === undefined || !q.includes(r.back) ? "read" : "recall";
      const done = progress(p, c, key, deck, dir, now);
      // Dos plantillas pueden preguntar lo mismo: aquí es una sola tarjeta.
      if (done && !taken.has(done.id)) { taken.add(done.id); cards.push(done); }
    }
  }
  return { decks: [...decks.values()].filter((d) => d.cards.length), cards, files: [...files.values()], skipped, suspended };
}

/**
 * Pasa el estado de una tarjeta de Anki al de aquí. Con FSRS activado en Anki,
 * la memoria viene escrita. Sin él se parte del intervalo, que apunta a un 90 %
 * de recuerdo, y de la facilidad: es una aproximación que se corrige sola al
 * repasar.
 */
function progress(p: Package, c: AnkiCard, id: string, deck: MyDeck, dir: Dir, now: Date): Card | null {
  if (c.type < 2 || c.queue === -1 || c.ivl <= 0) return null;
  // Una fecha enorme es una hora exacta: la tarjeta se estaba reaprendiendo.
  const due = c.due > 1e9 ? c.due * 1000 : (p.start + c.due * 86400) * 1000;
  const last = Math.min(due - c.ivl * 864e5, now.getTime());
  if (!Number.isFinite(due) || Math.abs(due) > 8e15) return null;
  return {
    ...newCard("mine", `${deck.id}/${id}`, deck.lang, now, dir),
    due: new Date(due).toISOString(),
    last: new Date(last).toISOString(),
    stability: c.memory?.s ?? c.ivl,
    difficulty: Math.min(10, Math.max(1, c.memory?.d ?? 5 + (2.5 - (c.ease || 2.5)) * 4)),
    reps: c.reps, lapses: c.lapses, state: State.Review, scheduled: c.ivl,
  };
}
