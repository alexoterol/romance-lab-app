import type { Grade } from "ts-fsrs";
import { grade, isExercise, newCard, RETENTION, State, unpackCard, type Card, type PackedCard } from "./srs";
import { nextSpoken, type Spoken } from "./aloud";
import type { Clarity } from "./spoken";
import { LANGS, type Lang, type Level, type UiLang, type Unit, type Word } from "./types";

export interface Settings {
  ui: UiLang;
  /** Lenguas que ya habla. La primera es el puente. */
  knows: Lang[];
  /** Lenguas que aprende, en orden de prioridad. */
  learning: Lang[];
  /** Cada lengua va dos unidades por detrás de la anterior. */
  staggered: boolean;
  /** Tarjetas nuevas al día. */
  dailyNew: number;
  ptVariant: "BR" | "PT";
  /** Día en que se guardó la última copia fuera de la app. */
  copied: string | null;
  /** Voz del aparato elegida a mano para una lengua. Sin ella, la mejor que haya. */
  voices: Partial<Record<Lang, string>>;
  autoplay: boolean;
  /** Al grabarse, que el teléfono diga qué palabras entendió, si sabe hacerlo sin conexión. */
  marks: boolean;
  /** Tarjetas nuevas por tanda en los mazos. */
  deckNew: number;
  /** Cuánto se quiere recordar: 0.85, 0.9 o 0.95. */
  retention: number;
  /** Qué se practica en los mazos. */
  deckDir: "read" | "recall" | "both";
  /** Al entender, esconder el texto y dejar solo la voz. */
  deckEar: boolean;
  /** A qué hora avisar, en minutos desde medianoche. Null: nunca. */
  remind: number | null;
}

/** Una prueba de nivel aprobada. */
interface Pass { level: Level; day: string; score: number; total: number }
/** Las tres cosas del plan de un día. */
type PlanItem = "review" | "lesson" | "extra";

/** Mazo creado o importado por quien estudia. */
export interface MyDeck {
  id: string;
  name: string;
  lang: Lang;
  cards: MyCard[];
}

export interface MyCard {
  id: string;
  front: string;
  back: string;
  example?: string;
  exampleBack?: string;
  /** Archivos del mazo de Anki, guardados en su carpeta. Si faltan, lee la voz del teléfono. */
  audio?: string;
  exampleAudio?: string;
  image?: string;
  /** Un hueco que rellenar: al revés no tendría sentido. */
  one?: true;
}

export interface DayLog {
  n: number;
  ok: number;
  fresh: number;
  /** Tarjetas de mazo estrenadas. No gastan el cupo de las lecciones. */
  deck?: number;
  /** Frases dichas en voz alta. No cuentan como acierto ni como fallo. */
  said?: number;
}

export interface AppState {
  v: 2;
  settings: Settings | null;
  /** Unidad → lenguas en las que ya hizo la lección. */
  done: Record<string, Lang[]>;
  cards: Record<string, Card>;
  /** Fecha local → actividad por lengua. */
  days: Record<string, Partial<Record<Lang, DayLog>>>;
  /** "pt>it": buscaba portugués y le salió italiano. */
  mixups: Record<string, number>;
  /** "word:noche", "bridge:ct", "row:genero.1". */
  saved: string[];
  heard: Record<string, Lang[]>;
  /** Palabra → gancho escrito por quien estudia. */
  notes: Record<string, string>;
  /** Mazos propios. */
  mine: MyDeck[];
  /** Lengua → unidad por la que empieza, si ya sabía algo. Las de antes no cuentan como pendientes. */
  placed: Partial<Record<Lang, string>>;
  /** Lengua → la unidad que se abre de muestra sin comprar. Se fija la primera vez. */
  sample: Partial<Record<Lang, string>>;
  /** "genero:pt": hecha la primera mitad de la lección. */
  half: string[];
  /** Lo hecho hoy del plan. */
  plan: { day: string; done: PlanItem[] };
  exams: Partial<Record<Lang, Pass[]>>;
  /** Fecha → resultado de «Descifra», una cifra por palabra: 2 a la primera, 1 con pista, 0 no. */
  decoded: Record<string, string>;
  /** Frase y lengua → cómo salió la última vez y cuándo vuelve. */
  spoken: Record<string, Spoken>;
}

export const EMPTY: AppState = {
  v: 2, settings: null, done: {}, cards: {}, days: {}, mixups: {}, saved: [], heard: {}, notes: {}, mine: [],
  placed: {}, sample: {}, half: [], plan: { day: "", done: [] }, exams: {}, decoded: {}, spoken: {},
};

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** El día de estudio cambia a las cuatro de la mañana, no a medianoche. */
const TURN = 4;
/**
 * Hasta cuándo se considera que algo toca hoy. Lo que vence esta tarde se puede
 * repasar por la mañana: si no, quien estudia cada día a una hora distinta se
 * encontraría la lista vacía y perdería el día.
 */
export function cutoff(now: Date): number {
  const d = new Date(now);
  if (d.getHours() >= TURN) d.setDate(d.getDate() + 1);
  d.setHours(TURN, 0, 0, 0);
  return d.getTime() - 1;
}
export const isDue = (c: Card, now: Date): boolean => c.state !== State.New && Date.parse(c.due) <= cutoff(now);

export type Action =
  | { type: "load"; state: AppState }
  | { type: "settings"; patch: Partial<Settings> }
  /** `card` estrena una tarjeta que todavía no existía: en los mazos solo se guarda lo que se estudia. */
  | { type: "answer"; lang: Lang; ok: boolean; cardId?: string; card?: Card; rating?: Grade; mixup?: Lang; now?: Date }
  /** Deshace la última respuesta en un mazo. */
  | { type: "undo"; cards: AppState["cards"]; days: AppState["days"] }
  | { type: "deck"; deck: MyDeck }
  /** Mazos traídos de Anki. Los que ya estaban se actualizan. */
  | { type: "import"; decks: MyDeck[]; cards: Card[] }
  | { type: "dropDeck"; id: string }
  | { type: "addCards"; cards: Card[] }
  /** `part` 1: queda la otra mitad. Sin parte, la lección entera. */
  | { type: "finishLesson"; unit: string; lang: Lang; part?: 1 | 2; now?: Date }
  | { type: "place"; lang: Lang; unit: string | null }
  | { type: "exam"; lang: Lang; pass: Pass }
  | { type: "tick"; item: PlanItem; now?: Date }
  | { type: "decoded"; day: string; marks: string }
  | { type: "spoke"; lang: Lang; id: string; clarity: Clarity; tries: number; missed: number[]; now?: Date }
  | { type: "toggleSaved"; key: string }
  | { type: "heard"; id: string; lang: Lang }
  | { type: "note"; word: string; text: string }
  | { type: "reset" };

export const DEFAULTS: Settings = { ui: "es", knows: ["es"], learning: ["pt", "it", "fr"], staggered: true, dailyNew: 8, ptVariant: "BR", copied: null, voices: {}, autoplay: true, marks: true, deckNew: 10, retention: 0.9, deckDir: "read", deckEar: false, remind: null };

export const halfKey = (unit: string, lang: Lang) => `${unit}:${lang}`;

export function reduce(s: AppState, a: Action): AppState {
  switch (a.type) {
    case "load":
      return a.state;
    case "settings":
      return { ...s, settings: { ...DEFAULTS, ...s.settings, ...a.patch } };
    case "addCards": {
      const cards = { ...s.cards };
      for (const c of a.cards) if (!cards[c.id]) cards[c.id] = c;
      return { ...s, cards };
    }
    case "answer": {
      const now = a.now ?? new Date();
      const k = dayKey(now);
      const prev = s.days[k]?.[a.lang] ?? { n: 0, ok: 0, fresh: 0 };
      const known = a.cardId ? s.cards[a.cardId] : undefined;
      const card = known ?? a.card;
      const first = card?.state === State.New && a.rating ? 1 : 0;
      const log: DayLog = { ...prev, n: prev.n + 1, ok: prev.ok + (a.ok ? 1 : 0), fresh: prev.fresh + (a.card ? 0 : first) };
      if (a.card && first) log.deck = (prev.deck ?? 0) + 1;
      const days = { ...s.days, [k]: { ...s.days[k], [a.lang]: log } };
      const cards = card && a.rating ? { ...s.cards, [card.id]: grade(card, a.rating, now, s.settings?.retention) } : s.cards;
      const mk = a.mixup ? `${a.lang}>${a.mixup}` : null;
      return { ...s, days, cards, mixups: mk ? { ...s.mixups, [mk]: (s.mixups[mk] ?? 0) + 1 } : s.mixups };
    }
    case "finishLesson": {
      const next = reduce(s, { type: "tick", item: "lesson", now: a.now });
      const key = halfKey(a.unit, a.lang);
      const was = s.done[a.unit] ?? [];
      if (a.part === 1) return was.includes(a.lang) || s.half.includes(key) ? next : { ...next, half: [...s.half, key] };
      return { ...next, half: s.half.filter((x) => x !== key), done: was.includes(a.lang) ? s.done : { ...s.done, [a.unit]: [...was, a.lang] } };
    }
    case "place": {
      const { [a.lang]: _, ...rest } = s.placed;
      const sample = a.unit && !s.sample[a.lang] ? { ...s.sample, [a.lang]: a.unit } : s.sample;
      return { ...s, sample, placed: a.unit ? { ...rest, [a.lang]: a.unit } : rest };
    }
    case "exam": {
      const was = (s.exams[a.lang] ?? []).filter((x) => x.level !== a.pass.level);
      return { ...s, exams: { ...s.exams, [a.lang]: [...was, a.pass] } };
    }
    case "tick": {
      const day = dayKey(a.now);
      const done = s.plan.day === day ? s.plan.done : [];
      return done.includes(a.item) ? s : { ...s, plan: { day, done: [...done, a.item] } };
    }
    case "decoded": {
      // Con dos meses basta para enseñar la racha.
      const kept = Object.fromEntries(Object.entries(s.decoded).sort(([x], [y]) => (x < y ? 1 : -1)).slice(0, 60));
      return s.decoded[a.day] ? s : { ...s, decoded: { ...kept, [a.day]: a.marks } };
    }
    case "spoke": {
      const now = a.now ?? new Date();
      const k = dayKey(now);
      const prev = s.days[k]?.[a.lang] ?? { n: 0, ok: 0, fresh: 0 };
      return {
        ...s,
        days: { ...s.days, [k]: { ...s.days[k], [a.lang]: { ...prev, said: (prev.said ?? 0) + 1 } } },
        // Leerla no demuestra que se recuerde: las tarjetas no se tocan.
        spoken: { ...s.spoken, [a.id]: nextSpoken(s.spoken[a.id], a, now) },
      };
    }
    case "toggleSaved":
      return { ...s, saved: s.saved.includes(a.key) ? s.saved.filter((x) => x !== a.key) : [a.key, ...s.saved] };
    case "heard": {
      const was = s.heard[a.id] ?? [];
      const next = reduce(s, { type: "tick", item: "extra" });
      return was.includes(a.lang) ? next : { ...next, heard: { ...s.heard, [a.id]: [...was, a.lang] } };
    }
    case "note": {
      const { [a.word]: _, ...rest } = s.notes;
      const text = a.text.trim();
      return { ...s, notes: text ? { ...rest, [a.word]: text } : rest };
    }
    case "undo":
      return { ...s, cards: a.cards, days: a.days };
    case "deck": {
      const at = s.mine.findIndex((d) => d.id === a.deck.id);
      // Al quitar una tarjeta de un mazo se va también su historia.
      const keep = new Set(a.deck.cards.map((c) => `${a.deck.id}/${c.id}`));
      const gone = Object.values(s.cards).filter((c) => c.kind === "mine" && c.ref.startsWith(`${a.deck.id}/`) && !keep.has(c.ref));
      const cards = gone.length ? Object.fromEntries(Object.entries(s.cards).filter(([, c]) => !gone.includes(c))) : s.cards;
      return { ...s, cards, mine: at === -1 ? [...s.mine, a.deck] : s.mine.map((d, i) => (i === at ? a.deck : d)) };
    }
    case "import": {
      const next = a.decks.reduce((x, deck) => reduce(x, { type: "deck", deck }), s);
      const cards = { ...next.cards };
      // Si la misma tarjeta se ha estudiado en los dos sitios, manda la última vez.
      for (const c of a.cards) if (!cards[c.id]?.last || (c.last ?? "") > cards[c.id]!.last!) cards[c.id] = c;
      return { ...next, cards };
    }
    case "dropDeck": {
      // Se van también sus tarjetas: no volverán a salir en los repasos.
      const cards = Object.fromEntries(Object.entries(s.cards).filter(([, c]) => !(c.kind === "mine" && c.ref.startsWith(`${a.id}/`))));
      return { ...s, cards, mine: s.mine.filter((d) => d.id !== a.id) };
    }
    case "reset":
      return EMPTY;
  }
}

/** Acepta solo una copia que la app entienda; cualquier otra cosa devuelve null. */
export function parseBackup(raw: string): AppState | null {
  try {
    const x = JSON.parse(raw) as Partial<Omit<AppState, "cards">> & { cards?: Record<string, Card | PackedCard> };
    if (x?.v !== 2 || typeof x.cards !== "object" || !x.cards) return null;
    const okLang = (l: unknown) => LANGS.includes(l as Lang);
    const cards: AppState["cards"] = {};
    // Las copias antiguas traen las tarjetas enteras; las de ahora, compactas.
    for (const [id, y] of Object.entries(x.cards)) {
      const c = Array.isArray(y) ? unpackCard(id, y) : y;
      if (!c || typeof c.id !== "string" || !okLang(c.lang) || Number.isNaN(Date.parse(c.due))) return null;
      cards[id] = c;
    }
    const st = x.settings;
    if (st && (!Array.isArray(st.learning) || !st.learning.length || !st.learning.every(okLang) || !Array.isArray(st.knows))) return null;
    // Las copias anteriores no traen ganchos ni mazos propios.
    const notes = x.notes && typeof x.notes === "object" ? x.notes : {};
    const mine = (Array.isArray(x.mine) ? x.mine : []).filter((d) => d && typeof d.id === "string" && typeof d.name === "string" && okLang(d.lang) && Array.isArray(d.cards));
    const settings = st ? { ...DEFAULTS, ...st } : null;
    if (settings && !(RETENTION as readonly number[]).includes(settings.retention)) settings.retention = DEFAULTS.retention;
    const whole = <T,>(v: T | undefined, or: T): T => (v && typeof v === "object" && Array.isArray(v) === Array.isArray(or) ? v : or);
    return {
      ...EMPTY, ...x, cards, notes, mine, settings,
      placed: whole(x.placed, {}), sample: whole(x.sample, {}), half: whole(x.half, []), exams: whole(x.exams, {}), decoded: whole(x.decoded, {}), spoken: whole(x.spoken, {}),
      plan: Array.isArray(x.plan?.done) ? x.plan : EMPTY.plan,
    } as AppState;
  } catch {
    return null;
  }
}

// ── Consultas ──────────────────────────────────────────────────────────────

/** Lo hecho un día en una lengua: respuestas y frases dichas. */
export const effort = (x?: DayLog): number => (x?.n ?? 0) + (x?.said ?? 0);
export const studiedOn = (days: AppState["days"], day: string): boolean => Object.values(days[day] ?? {}).some((x) => effort(x) > 0);

/** Cada siete días seguidos se gana uno libre, hasta tres. Más de dos días sin aparecer ya no los cubre nada. */
const REST_EVERY = 7;
const REST_MAX = 3;
const GAP_MAX = 2;
export interface Streak {
  /** Días estudiados sin romper la racha. Los libres no suman. */
  run: number;
  longest: number;
  /** Los que quedan por gastar. */
  rest: number;
  /** Días libres que se han gastado desde la última vez que se estudió, o para llegar a ella. */
  used: number;
}
const dayNumber = (k: string) => { const [y, m, d] = k.split("-").map(Number) as [number, number, number]; return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

/** La racha, calculada desde el principio con lo que hay apuntado. Hoy todavía no cuenta en contra. */
export function streakOf(days: AppState["days"], now = new Date()): Streak {
  const today = dayNumber(dayKey(now));
  const list = Object.keys(days).filter((k) => studiedOn(days, k)).map(dayNumber).filter((n) => n <= today).sort((a, b) => a - b);
  let run = 0, longest = 0, rest = 0, used = 0;
  let last: number | null = null;
  /** Salta los días perdidos con los libres, o empieza de cero. */
  const cross = (missed: number) => {
    used = 0;
    if (missed <= 0) return;
    if (missed <= GAP_MAX && missed <= rest) { rest -= missed; used = missed; }
    else { run = 0; rest = 0; }
  };
  for (const n of list) {
    if (last !== null) cross(n - last - 1);
    run++;
    if (run % REST_EVERY === 0) rest = Math.min(REST_MAX, rest + 1);
    longest = Math.max(longest, run);
    last = n;
  }
  if (last !== null && last < today) cross(today - last - 1);
  return { run, longest, rest, used };
}
export const streak = (days: AppState["days"], now = new Date()): number => streakOf(days, now).run;

/** Con una semana de estudio ya hay algo que perder: toca copia si no hay ninguna, o si la última tiene más de un mes. */
export function copyDue(s: AppState, now = new Date()): boolean {
  if (Object.keys(s.days).length < 7) return false;
  const last = s.settings?.copied;
  return !last || dayNumber(dayKey(now)) - dayNumber(last) > 30;
}

/** La otra cara de la misma palabra ya salió hoy: verla ahora sería hacer trampa. */
export function buried(cards: AppState["cards"], id: string, now: Date): boolean {
  const twin = cards[id.startsWith("r:") ? id.slice(2) : `r:${id}`];
  return !!twin?.last && dayKey(new Date(twin.last)) === dayKey(now);
}

/** Vencidas de los mazos, una cara por palabra. Las que ya salen en «Repasar» no se cuentan dos veces. */
export function deckDue(s: AppState, now = new Date()): Card[] {
  const one = new Map<string, Card>();
  for (const c of Object.values(s.cards)) {
    if (isExercise(c) || c.state === State.New || !s.settings?.learning.includes(c.lang) || !isDue(c, now) || buried(s.cards, c.id, now)) continue;
    const key = `${c.kind}:${c.ref}:${c.lang}`;
    const was = one.get(key);
    if (!was || Date.parse(c.due) < Date.parse(was.due)) one.set(key, c);
  }
  return [...one.values()].sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
}

export function countDue(s: AppState, now = new Date()) {
  const st = s.settings;
  let review = 0;
  let fresh = 0;
  for (const c of Object.values(s.cards)) {
    if (!isExercise(c) || !st?.learning.includes(c.lang) || buried(s.cards, c.id, now)) continue;
    if (c.state === State.New) fresh++;
    else if (isDue(c, now)) review++;
  }
  const today = Object.values(s.days[dayKey(now)] ?? {}).reduce((a, x) => a + (x?.fresh ?? 0), 0);
  return { review, fresh: Math.min(fresh, Math.max(0, (st?.dailyNew ?? 0) - today)) };
}

/** Por qué unidad empieza una lengua: la primera, o la que dijo la prueba de nivel. */
export const startOf = (s: AppState, units: Unit[], l: Lang): number => Math.max(0, units.findIndex((u) => u.id === s.placed[l]));

export interface NextLesson { unit: Unit; lang: Lang; part: 1 | 2 }

/**
 * La siguiente lección. Con el escalonado, cada lengua espera a que la anterior
 * haya hecho dos lecciones más: así lo nuevo se asienta antes de que llegue su
 * gemelo. Se cuentan las hechas, no el número de unidad, porque cada lengua
 * puede haber empezado en un sitio distinto.
 */
export function nextLesson(s: AppState, units: Unit[], open: (u: Unit, l: Lang) => boolean = () => true): NextLesson | null {
  const st = s.settings;
  if (!st) return null;
  const find = (l: Lang) => {
    const from = startOf(s, units, l);
    const left = (u: Unit) => !s.done[u.id]?.includes(l);
    let at = units.findIndex((u, n) => n >= from && left(u) && open(u, l));
    // Lo que sigue es de pago: quedan las abiertas que la prueba de nivel se saltó.
    if (at === -1 && units.some((u, n) => n >= from && left(u))) at = units.findIndex((u) => left(u) && open(u, l));
    return { at, run: at === -1 ? Infinity : units.filter((u) => !left(u)).length };
  };
  const gap = st.staggered ? 2 : 1;
  for (let i = st.learning.length - 1; i >= 0; i--) {
    const l = st.learning[i]!;
    const { at, run } = find(l);
    if (at === -1) continue;
    const before = i > 0 ? find(st.learning[i - 1]!).run : Infinity;
    if (before - run >= gap) return { unit: units[at]!, lang: l, part: s.half.includes(halfKey(units[at]!.id, l)) ? 2 : 1 };
  }
  return null;
}

/** Racha de «Descifra». Hoy todavía no cuenta en contra. */
export function decodedRun(s: AppState, now = new Date()): number {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!s.decoded[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  for (; s.decoded[dayKey(d)]; n++) d.setDate(d.getDate() - 1);
  return n;
}

/** Tarjetas que estrena una lección: las palabras de la unidad y sus huecos, en una lengua. */
export function lessonCards(unit: Unit, lang: Lang, words: Map<string, Word>, now = new Date()): Card[] {
  return [
    ...unit.words.filter((w) => words.has(w)).map((w) => newCard("word", w, lang, now)),
    ...unit.drills.filter((d) => d.lang === lang).map((d) => newCard("drill", d.id, lang, now)),
  ];
}

