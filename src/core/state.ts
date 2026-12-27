import type { Grade } from "ts-fsrs";
import { grade, newCard, Rating, State, type Card } from "./srs";
import { LANGS, type Lang, type UiLang, type Unit, type Word } from "./types";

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
  autoplay: boolean;
}

export interface DayLog {
  n: number;
  ok: number;
  fresh: number;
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
}

export const EMPTY: AppState = { v: 2, settings: null, done: {}, cards: {}, days: {}, mixups: {}, saved: [], heard: {} };

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type Action =
  | { type: "load"; state: AppState }
  | { type: "settings"; patch: Partial<Settings> }
  | { type: "answer"; lang: Lang; ok: boolean; cardId?: string; rating?: Grade; mixup?: Lang; now?: Date }
  | { type: "addCards"; cards: Card[] }
  | { type: "finishLesson"; unit: string; lang: Lang }
  | { type: "toggleSaved"; key: string }
  | { type: "heard"; id: string; lang: Lang }
  | { type: "reset" };

const DEFAULTS: Settings = { ui: "es", knows: ["es"], learning: ["pt", "it", "fr"], staggered: true, dailyNew: 8, ptVariant: "BR", autoplay: true };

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
      const card = a.cardId ? s.cards[a.cardId] : undefined;
      const fresh = card?.state === State.New && a.rating ? 1 : 0;
      const days = { ...s.days, [k]: { ...s.days[k], [a.lang]: { n: prev.n + 1, ok: prev.ok + (a.ok ? 1 : 0), fresh: prev.fresh + fresh } } };
      const cards = card && a.rating ? { ...s.cards, [card.id]: grade(card, a.rating, now) } : s.cards;
      const mk = a.mixup ? `${a.lang}>${a.mixup}` : null;
      return { ...s, days, cards, mixups: mk ? { ...s.mixups, [mk]: (s.mixups[mk] ?? 0) + 1 } : s.mixups };
    }
    case "finishLesson": {
      const was = s.done[a.unit] ?? [];
      return was.includes(a.lang) ? s : { ...s, done: { ...s.done, [a.unit]: [...was, a.lang] } };
    }
    case "toggleSaved":
      return { ...s, saved: s.saved.includes(a.key) ? s.saved.filter((x) => x !== a.key) : [a.key, ...s.saved] };
    case "heard": {
      const was = s.heard[a.id] ?? [];
      return was.includes(a.lang) ? s : { ...s, heard: { ...s.heard, [a.id]: [...was, a.lang] } };
    }
    case "reset":
      return EMPTY;
  }
}

/** Acepta solo una copia que la app entienda; cualquier otra cosa devuelve null. */
export function parseBackup(raw: string): AppState | null {
  try {
    const x = JSON.parse(raw) as Partial<AppState>;
    if (x?.v !== 2 || typeof x.cards !== "object" || !x.cards) return null;
    const okLang = (l: unknown) => LANGS.includes(l as Lang);
    for (const c of Object.values(x.cards)) {
      if (!c || typeof c.id !== "string" || !okLang(c.lang) || Number.isNaN(Date.parse(c.due))) return null;
    }
    const st = x.settings;
    if (st && (!Array.isArray(st.learning) || !st.learning.length || !st.learning.every(okLang) || !Array.isArray(st.knows))) return null;
    return { ...EMPTY, ...x, settings: st ? { ...DEFAULTS, ...st } : null } as AppState;
  } catch {
    return null;
  }
}

// ── Consultas ──────────────────────────────────────────────────────────────

/** Días seguidos con actividad. Hoy todavía no cuenta en contra. */
export function streak(days: AppState["days"], now = new Date()): number {
  const active = (d: Date) => Object.values(days[dayKey(d)] ?? {}).some((x) => (x?.n ?? 0) > 0);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!active(d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(d)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function countDue(s: AppState, now = new Date()) {
  const st = s.settings;
  let review = 0;
  let fresh = 0;
  for (const c of Object.values(s.cards)) {
    if (!st?.learning.includes(c.lang)) continue;
    if (c.state === State.New) fresh++;
    else if (Date.parse(c.due) <= now.getTime()) review++;
  }
  const today = Object.values(s.days[dayKey(now)] ?? {}).reduce((a, x) => a + (x?.fresh ?? 0), 0);
  return { review, fresh: Math.min(fresh, Math.max(0, (st?.dailyNew ?? 0) - today)) };
}

/**
 * La siguiente lección. Con el escalonado, cada lengua espera a que la anterior
 * le saque dos unidades: así lo nuevo se asienta antes de que llegue su gemelo.
 */
export function nextLesson(s: AppState, units: Unit[]): { unit: Unit; lang: Lang } | null {
  const st = s.settings;
  if (!st) return null;
  const pos = (l: Lang) => {
    const i = units.findIndex((u) => !s.done[u.id]?.includes(l));
    return i === -1 ? units.length : i;
  };
  const gap = st.staggered ? 2 : 1;
  for (let i = st.learning.length - 1; i >= 0; i--) {
    const l = st.learning[i]!;
    const p = pos(l);
    if (p >= units.length) continue;
    const before = i > 0 ? pos(st.learning[i - 1]!) : Infinity;
    if (before - p >= gap || before >= units.length) return { unit: units[p]!, lang: l };
  }
  return null;
}

/** Tarjetas que estrena una lección: las palabras de la unidad y sus huecos, en una lengua. */
export function lessonCards(unit: Unit, lang: Lang, words: Map<string, Word>, now = new Date()): Card[] {
  return [
    ...unit.words.filter((w) => words.has(w)).map((w) => newCard("word", w, lang, now)),
    ...unit.drills.filter((d) => d.lang === lang).map((d) => newCard("drill", d.id, lang, now)),
  ];
}

export { Rating };
