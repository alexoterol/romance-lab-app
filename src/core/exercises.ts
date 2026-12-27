import { Rating, State, type Card, type Grade } from "./srs";
import type { AppState, Settings } from "./state";
import { dayKey, lessonCards } from "./state";
import type { Verdict } from "./text";
import type { Bridge, Cloze, FalseFriend, GrammarRow, Lang, Text, Unit, Word, WordForm } from "./types";
import { LANGS } from "./types";

/** Todo lo que puede salir en una sesión. */
export type Step =
  | { kind: "row"; id: string; row: GrammarRow; lang: Lang }
  | { kind: "meet"; id: string; words: Word[]; lang: Lang }
  | { kind: "choose"; id: string; word: Word; lang: Lang; options: string[]; answer: string; cardId?: string; listen?: boolean }
  | { kind: "type"; id: string; word: Word; lang: Lang; cardId?: string }
  | { kind: "cloze"; id: string; drill: Cloze; lang: Lang; options: string[]; cardId?: string }
  | { kind: "which"; id: string; word: Word; lang: Lang; options: Lang[] }
  | { kind: "friend"; id: string; friend: FalseFriend; lang: Lang; options: Text[]; answer: number }
  | { kind: "bridge"; id: string; bridge: Bridge; word: Word; from: Lang; lang: Lang; options: string[]; answer: string };

export type Random = () => number;

export function shuffle<T>(list: readonly T[], rnd: Random = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** La forma que toca según se estudie portugués de Brasil o de Portugal. */
export const formOf = (w: Word, lang: Lang, st: Pick<Settings, "ptVariant"> | null): WordForm =>
  lang === "pt" && st?.ptVariant === "PT" && w.ptPT ? w.ptPT : w.forms[lang];

/**
 * Cuatro opciones: la buena, formas de las lenguas hermanas y palabras del mismo
 * tema. Las hermanas son las que entrenan a no mezclar.
 */
export function options(w: Word, lang: Lang, pool: Word[], st: Settings, rnd: Random = Math.random): string[] {
  const answer = formOf(w, lang, st).full;
  // La forma de la lengua puente ya está en la pregunta: repetirla regalaría una opción.
  const seen = new Set([answer, ...(st.knows[0] ? [formOf(w, st.knows[0], st).full] : [])]);
  const take = (list: string[], n: number) => {
    const out: string[] = [];
    for (const x of list) {
      if (out.length === n) break;
      if (!seen.has(x)) {
        seen.add(x);
        out.push(x);
      }
    }
    return out;
  };
  const sisters = take(shuffle(LANGS.filter((l) => l !== lang && l !== st.knows[0]), rnd).map((l) => formOf(w, l, st).full), 2);
  const near = shuffle(pool.filter((x) => x.id !== w.id && x.pos === w.pos), rnd).sort((a, b) => Number(b.theme === w.theme) - Number(a.theme === w.theme));
  const rest = take(near.map((x) => formOf(x, lang, st).full), 3 - sisters.length);
  return shuffle([answer, ...sisters, ...rest], rnd);
}

let uid = 0;
const nextId = () => `s${++uid}`;

const chooseStep = (w: Word, lang: Lang, pool: Word[], st: Settings, rnd: Random, cardId?: string, listen = false): Step => ({
  kind: "choose", id: nextId(), word: w, lang, options: options(w, lang, pool, st, rnd), answer: formOf(w, lang, st).full, cardId, listen,
});
const typeStep = (w: Word, lang: Lang, cardId?: string): Step => ({ kind: "type", id: nextId(), word: w, lang, cardId });
const clozeStep = (d: Cloze, rnd: Random, cardId?: string): Step => ({ kind: "cloze", id: nextId(), drill: d, lang: d.lang, options: shuffle(d.options, rnd), cardId });

/** La lección: dos patrones, dos huecos, palabras, dos patrones más, y a escribir. */
export function lesson(unit: Unit, lang: Lang, words: Map<string, Word>, pool: Word[], st: Settings, rnd: Random = Math.random): Step[] {
  const cards = lessonCards(unit, lang, words);
  const idOf = (ref: string) => cards.find((c) => c.ref === ref)?.id;
  const rows = unit.rows.map((row): Step => ({ kind: "row", id: nextId(), row, lang }));
  const drills = shuffle(unit.drills.filter((d) => d.lang === lang), rnd).map((d) => clozeStep(d, rnd, idOf(d.id)));
  const first = unit.words.map((id) => words.get(id)).filter((w): w is Word => !!w).slice(0, 6);
  const half = Math.ceil(rows.length / 2);
  return [
    ...rows.slice(0, half),
    ...drills.slice(0, 1),
    { kind: "meet", id: nextId(), words: first, lang },
    ...shuffle(first, rnd).map((w) => chooseStep(w, lang, pool, st, rnd, idOf(w.id))),
    ...rows.slice(half),
    ...drills.slice(1),
    // Al final se escriben tres de las palabras nuevas, ya sin nota: es refuerzo.
    ...shuffle(first, rnd).slice(0, 3).map((w) => typeStep(w, lang)),
  ];
}

/** Separa las tarjetas de la misma palabra para que una no regale la otra. */
export function spread(cards: Card[]): Card[] {
  const out: Card[] = [];
  const rest = [...cards];
  while (rest.length) {
    const recent = out.slice(-3).map((c) => c.ref);
    const i = rest.findIndex((c) => !recent.includes(c.ref));
    out.push(...rest.splice(i === -1 ? 0 : i, 1));
  }
  return out;
}

export interface Library {
  words: Map<string, Word>;
  pool: Word[];
  drills: Map<string, Cloze>;
}

/** La sesión de hoy: lo vencido primero y después las nuevas que permita el cupo. */
export function review(s: AppState, lib: Library, now = new Date(), limit = 20, rnd: Random = Math.random): Step[] {
  const st = s.settings;
  if (!st) return [];
  const mine = Object.values(s.cards).filter((c) => st.learning.includes(c.lang) && (c.kind === "word" ? lib.words.has(c.ref) : lib.drills.has(c.ref)));
  const due = mine.filter((c) => c.state !== State.New && Date.parse(c.due) <= now.getTime()).sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  const used = Object.values(s.days[dayKey(now)] ?? {}).reduce((a, x) => a + (x?.fresh ?? 0), 0);
  const fresh = mine.filter((c) => c.state === State.New).slice(0, Math.max(0, st.dailyNew - used));
  const queue = spread([...due.slice(0, limit), ...fresh].slice(0, limit));

  return queue.flatMap((c): Step[] => {
    if (c.kind === "drill") return [clozeStep(lib.drills.get(c.ref)!, rnd, c.id)];
    const w = lib.words.get(c.ref)!;
    if (c.state === State.New) return [{ kind: "meet", id: nextId(), words: [w], lang: c.lang }, chooseStep(w, c.lang, lib.pool, st, rnd, c.id)];
    if (c.stability < 7) return [chooseStep(w, c.lang, lib.pool, st, rnd, c.id, c.reps % 2 === 1)];
    return [typeStep(w, c.lang, c.id)];
  });
}

// ── Juegos ─────────────────────────────────────────────────────────────────

/** ¿De qué lengua es esta palabra? Solo palabras que se escriben distinto en las cuatro. */
export function whichGame(pool: Word[], st: Settings, n = 12, rnd: Random = Math.random): Step[] {
  const clear = pool.filter((w) => new Set(LANGS.map((l) => w.forms[l].bare)).size === 4);
  return shuffle(clear, rnd).slice(0, n).map((word): Step => ({
    kind: "which", id: nextId(), word, lang: shuffle(LANGS.filter((l) => st.learning.includes(l)), rnd)[0]!, options: [...LANGS],
  }));
}

export function friendGame(all: FalseFriend[], st: Settings, n = 10, rnd: Random = Math.random): Step[] {
  const mine = all.filter((f) => st.learning.includes(f.lang));
  return shuffle(mine, rnd).slice(0, n).map((friend): Step => {
    const others = shuffle(mine.filter((f) => f.id !== friend.id && f.means.es !== friend.means.es && f.means.es !== friend.looksLike.es), rnd);
    const opts = shuffle([friend.means, friend.looksLike, others[0]!.means], rnd);
    return { kind: "friend", id: nextId(), friend, lang: friend.lang, options: opts, answer: opts.indexOf(friend.means) };
  });
}

/** Con la regla a la vista, adivina una palabra que quizá no has visto nunca. */
export function bridgeGame(b: Bridge, words: Map<string, Word>, st: Settings, n = 8, rnd: Random = Math.random): Step[] {
  const from = st.knows[0] ?? "es";
  const list = shuffle(b.words, rnd).map((id) => words.get(id)).filter((w): w is Word => !!w);
  const steps: Step[] = [];
  for (const word of list) {
    for (const lang of shuffle(st.learning.filter((l) => l !== from), rnd)) {
      if (word.otherOrigin?.includes(lang) || word.otherOrigin?.includes(from)) continue;
      const answer = word.forms[lang].bare;
      const set = new Set<string>([answer]);
      for (const l of shuffle(LANGS, rnd)) if (l !== lang && l !== from && set.size < 3) set.add(word.forms[l].bare);
      for (const o of list) if (set.size < 4) set.add(o.forms[lang].bare);
      if (set.size < 3) continue;
      steps.push({ kind: "bridge", id: nextId(), bridge: b, word, from, lang, options: shuffle([...set], rnd), answer });
      break;
    }
  }
  return steps.slice(0, n);
}

/** De la corrección a la nota de FSRS. Un acierto con pega cuenta como difícil. */
export function ratingFor(v: Verdict): Grade {
  if (v.kind === "exact") return Rating.Good;
  if (v.kind === "accent" || v.kind === "article" || v.kind === "typo") return Rating.Hard;
  return Rating.Again;
}
export const isRight = (v: Verdict) => v.kind !== "wrong" && v.kind !== "sister";
