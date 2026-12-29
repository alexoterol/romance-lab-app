import { isExercise, Rating, State, type Grade } from "./srs";
import type { AppState, Settings } from "./state";
import { buried, dayKey, isDue, lessonCards } from "./state";
import { distance, stripAccents, tidy, type Verdict } from "./text";
import type { UiLang, Bridge, Cloze, FalseFriend, GrammarRow, Lang, Riddle, Text, Unit, Word, WordForm } from "./types";
import type { Sentence } from "./types";
import { LANGS } from "./types";

/** Todo lo que puede salir en una sesión. */
export type Step =
  | { kind: "riddle"; id: string; riddle: Riddle; lang: Lang; options: Text[]; answer: Text }
  | { kind: "row"; id: string; row: GrammarRow; lang: Lang }
  | { kind: "meet"; id: string; words: Word[]; lang: Lang }
  | { kind: "choose"; id: string; word: Word; lang: Lang; options: string[]; answer: string; cardId?: string; listen?: boolean }
  | { kind: "type"; id: string; word: Word; lang: Lang; cardId?: string }
  | { kind: "cloze"; id: string; drill: Cloze; lang: Lang; options: string[]; cardId?: string }
  /** Montar la frase. Sobra una ficha, de una lengua hermana. Con `ear`, y si hay voz, se escribe de oído. */
  | { kind: "order"; id: string; sentence: Sentence; lang: Lang; tiles: string[]; ear?: boolean }
  /** Decirla en voz alta y compararse. Sin nota. */
  | { kind: "speak"; id: string; sentence: Sentence; lang: Lang }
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
/** En qué lengua se dice lo que algo significa: una que ya se habla o la de la app, si no es justo la que se aprende. */
export const glossLang = (lang: Lang, from: Lang | undefined, ui: UiLang): UiLang => from ?? (ui !== lang ? ui : lang === "es" ? "en" : "es");
export const wordIn = (w: Word, l: UiLang, st: Pick<Settings, "ptVariant"> | null = null): string => (l === "en" ? w.en : formOf(w, l, st).full);

const RANK = { A1: 0, A2: 1, B1: 2, B2: 3 } as const;
const SWAP: Record<Lang, Record<string, string>> = {
  es: { el: "la", la: "el", los: "las", las: "los" },
  pt: { o: "a", a: "o", os: "as", as: "os" },
  it: { il: "la", lo: "la", i: "le", gli: "le" },
  fr: { le: "la", la: "le" },
};
/** La misma palabra con el artículo del otro género: «o noite». Nada, si el artículo no lo dice. */
export function swapArticle(f: WordForm, lang: Lang): string | null {
  if (!f.article || !f.full.startsWith(`${f.article} `)) return null;
  // En italiano el artículo masculino depende de cómo empieza la palabra.
  const it = (one: string, two: string) => (/^(s[^aeiou]|z|gn|ps|pn|x|y)/i.test(f.bare) ? one : two);
  const art = lang === "it" && f.article === "la" ? it("lo", "il") : lang === "it" && f.article === "le" ? (/^[aeiou]/i.test(f.bare) ? "gli" : it("gli", "i")) : SWAP[lang][f.article];
  return art ? `${art} ${f.bare}` : null;
}

/**
 * Cuatro opciones: la buena, la misma con el artículo cambiado, la forma de una
 * lengua hermana y palabras del mismo tema. La primera obliga a saber el género,
 * y la segunda, a no mezclar.
 */
export function options(w: Word, lang: Lang, pool: Word[], st: Settings, rnd: Random = Math.random, ear = false): string[] {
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
  const twin = swapArticle(formOf(w, lang, st), lang);
  const swapped = twin ? take([twin], 1) : [];
  const sisters = ear ? [] : take(shuffle(LANGS.filter((l) => l !== lang && l !== st.knows[0]), rnd).map((l) => formOf(w, l, st).full), swapped.length ? 1 : 2);
  // Del mismo tema y de un nivel parecido: «jornada de trabajo» no engaña a quien busca «livro».
  const far = (x: Word) => (x.theme === w.theme ? 0 : 2) + Math.abs(RANK[x.level] - RANK[w.level]);
  const like = pool.filter((x) => x.id !== w.id && x.pos === w.pos);
  // De oído, una palabra de otra lengua se descarta sola: hacen falta las que suenan parecido en esta.
  const flat = stripAccents(formOf(w, lang, st).bare.toLowerCase());
  const sounds = (x: Word) => { const b = stripAccents(formOf(x, lang, st).bare.toLowerCase()); const d = distance(b, flat); return d < 2 ? 9 : d / Math.max(3, flat.length) + far(x) / 20; };
  const near = ear
    ? shuffle(like, rnd).filter((x) => Math.abs(formOf(x, lang, st).bare.length - flat.length) <= 2).map((x) => ({ x, d: sounds(x) })).sort((a, b) => a.d - b.d).map(({ x }) => x)
    : shuffle(like, rnd).sort((a, b) => far(a) - far(b));
  const rest = take(near.map((x) => formOf(x, lang, st).full), 3 - sisters.length - swapped.length);
  return shuffle([answer, ...swapped, ...sisters, ...rest], rnd);
}

let uid = 0;
const nextId = () => `s${++uid}`;

const chooseStep = (w: Word, lang: Lang, pool: Word[], st: Settings, rnd: Random, cardId?: string, listen = false): Step => ({
  kind: "choose", id: nextId(), word: w, lang, options: options(w, lang, pool, st, rnd, listen), answer: formOf(w, lang, st).full, cardId, listen,
});
const typeStep = (w: Word, lang: Lang, cardId?: string): Step => ({ kind: "type", id: nextId(), word: w, lang, cardId });
const clozeStep = (d: Cloze, rnd: Random, cardId?: string): Step => ({ kind: "cloze", id: nextId(), drill: d, lang: d.lang, options: shuffle(d.options, rnd), cardId });

/** Parte una frase en fichas. Los signos sueltos del francés se quedan con su palabra. */
export const tilesOf = (s: string): string[] => s.replace(/\s+([?!:;»])/g, "\u00a0$1").replace(/«\s+/g, "«\u00a0").split(/[ \n]+/).filter(Boolean);

/** Frases de una lección que se pueden montar: ni muy cortas ni muy largas. */
const buildable = (list: Sentence[], lang: Lang) => list.filter((x) => { const n = tilesOf(x[lang]).length; return n >= 3 && n <= 9; });

function orderStep(x: Sentence, lang: Lang, rnd: Random, ear = false): Step {
  const mine = tilesOf(x[lang]);
  const have = new Set(mine.map(tidy));
  const strange = LANGS.filter((l) => l !== lang).flatMap((l) => tilesOf(x[l])).filter((w) => /^\p{Ll}{2,}$/u.test(w) && !have.has(tidy(w)));
  return { kind: "order", id: nextId(), sentence: x, lang, tiles: shuffle([...mine, ...shuffle(strange, rnd).slice(0, 1)], rnd), ear };
}

/** Palabras que se estrenan en cada mitad. Las que sobran llegan con los repasos. */
const HALF = 5;

/**
 * Media lección, unos seis minutos. Primero palabras, que es lo que se viene a
 * buscar, y la explicación después, ya con algo a lo que agarrarse. Dentro se
 * alternan elegir, oír, completar, montar la frase y escribir.
 */
export function lesson(unit: Unit, lang: Lang, words: Map<string, Word>, pool: Word[], st: Settings, rnd: Random = Math.random, part: 1 | 2 = 1): Step[] {
  const idOf = new Map(lessonCards(unit, lang, words).map((c) => [c.ref, c.id]));
  const list = unit.words.map((id) => words.get(id)).filter((w): w is Word => !!w).slice((part - 1) * HALF, part * HALF);
  const cut = Math.ceil(unit.rows.length / 2);
  const mine = part === 1 ? unit.rows.slice(0, cut) : unit.rows.slice(cut);
  const [row, ...rows] = mine.map((x): Step => ({ kind: "row", id: nextId(), row: x, lang }));
  const all = unit.drills.filter((d) => d.lang === lang);
  const [drill, ...drills] = (part === 1 ? all.slice(0, 1) : all.slice(1)).map((d) => clozeStep(d, rnd, idOf.get(d.id)));
  const phrases = shuffle(buildable(mine.flatMap((x) => [x.example, ...x.examples]), lang), rnd);
  const riddle = part === 1 ? unit.riddles.find((x) => x.lang === lang) : undefined;
  // La mitad de las palabras se reconocen de oído, si hay voz.
  const chooses = shuffle(list, rnd).map((w, i) => chooseStep(w, lang, pool, st, rnd, idOf.get(w.id), i % 2 === 1));
  const meet: Step[] = list.length ? [{ kind: "meet", id: nextId(), words: list, lang }] : [];
  const typed = shuffle(list, rnd).slice(0, 2).map((w) => typeStep(w, lang));
  const some = <T,>(...x: (T | undefined)[]) => x.filter((y): y is T => !!y);
  return part === 1
    ? some<Step>(
        // Intentarlo antes de saberlo ayuda a recordarlo, y por eso no lleva nota.
        riddle && { kind: "riddle", id: nextId(), riddle, lang, options: shuffle(riddle.options, rnd), answer: riddle.options[riddle.answer]! },
        ...meet, ...chooses.slice(0, 3), row, drill, ...chooses.slice(3), ...rows,
        phrases[0] && orderStep(phrases[0], lang, rnd), ...typed)
    : some<Step>(
        row, drill, ...meet, ...chooses.slice(0, 3), phrases[0] && orderStep(phrases[0], lang, rnd), ...rows, ...drills, ...chooses.slice(3),
        phrases[1] && orderStep(phrases[1], lang, rnd, true), phrases[2] && { kind: "speak", id: nextId(), sentence: phrases[2], lang }, ...typed);
}

/** Separa las tarjetas de la misma palabra para que una no regale la otra. */
export function spread<X>(cards: X[], refOf: (c: X) => string): X[] {
  const out: X[] = [];
  const rest = [...cards];
  while (rest.length) {
    const recent = out.slice(-3).map(refOf);
    const i = rest.findIndex((c) => !recent.includes(refOf(c)));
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
  const mine = Object.values(s.cards).filter((c) => isExercise(c) && st.learning.includes(c.lang) && !buried(s.cards, c.id, now) && (c.kind === "word" ? lib.words.has(c.ref) : lib.drills.has(c.ref)));
  const due = mine.filter((c) => isDue(c, now)).sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  const used = Object.values(s.days[dayKey(now)] ?? {}).reduce((a, x) => a + (x?.fresh ?? 0), 0);
  const fresh = mine.filter((c) => c.state === State.New).slice(0, Math.max(0, st.dailyNew - used));
  const queue = spread([...due.slice(0, limit), ...fresh].slice(0, limit), (c) => c.ref);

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
export const isRight = (v: Verdict) => v.kind !== "wrong" && v.kind !== "sister" && v.kind !== "gender";
