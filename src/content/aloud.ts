/** Las frases que alguien ya ha estudiado en una lengua, listas para decirlas en voz alta. */
import { glossLang } from "../core/exercises";
import { takeTurns, type Line } from "../core/aloud";
import { State, type Card } from "../core/srs";
import { halfKey, type AppState, type MyCard } from "../core/state";
import { bare, wordsOf } from "../core/spoken";
import type { Lang, Sentence, Unit } from "../core/types";
import { EXAMPLES, PHRASES, SENTENCES } from "./generated";
import { IDIOMS } from "./readings";
import { UNITS } from "./units";

/** Ni una palabra suelta ni un trabalenguas: lo que se dice de una vez sin coger aire. */
const FROM = 2;
const TO = 12;
export const sayable = (text: string): boolean => {
  const n = wordsOf(text).filter((x) => bare(x)).length;
  return n >= FROM && n <= TO && !/[/…()]|\.\.\./.test(text);
};

const phrases = new Map<string, Sentence>([...PHRASES.map((x) => [x.id, SENTENCES[x.s]!] as const), ...IDIOMS.map((x) => [x.id, x] as const)]);

/** Los patrones de una unidad que ya se han visto: con media lección, la primera mitad. */
const rowsSeen = (u: Unit, s: AppState, lang: Lang) =>
  s.done[u.id]?.includes(lang) ? u.rows : s.half.includes(halfKey(u.id, lang)) ? u.rows.slice(0, Math.ceil(u.rows.length / 2)) : [];

/** Con `unit`, solo las de esa unidad. Lo más reciente va primero. */
export function linesFor(s: AppState, lang: Lang, unit?: string): Line[] {
  const st = s.settings;
  const known = st?.knows.find((l) => l !== lang);
  const seen = new Set<string>();
  const line = (from: Line["from"], id: string, text: string, gloss: string): Line[] => {
    if (seen.has(text) || !sayable(text)) return [];
    seen.add(text);
    return [{ id: `${id}:${lang}`, lang, text, gloss, from }];
  };
  const make = (from: Line["from"], id: string, x: Sentence) => line(from, id, x[lang], x[glossLang(lang, known, st?.ui ?? "es")]);
  const units = unit ? UNITS.filter((u) => u.id === unit) : [...UNITS].reverse();
  const lessons = units.flatMap((u) => rowsSeen(u, s, lang).flatMap((r) => [r.example, ...r.examples].flatMap((x, i) => make("lesson", `${r.id}/${i}`, x))));
  if (unit) return lessons;
  // De las tarjetas, solo las que ya se han contestado alguna vez.
  const met = Object.values(s.cards).filter((c) => c.lang === lang && c.state !== State.New && !!c.last).sort((a, b) => (a.last! < b.last! ? 1 : -1));
  const of = (kind: Card["kind"]) => [...new Set(met.filter((c) => c.kind === kind).map((c) => c.ref))];
  const said = of("phrase").flatMap((ref) => { const x = phrases.get(ref); return x ? make("phrase", `f:${ref}`, x) : []; });
  const words = of("word").flatMap((ref) => { const at = EXAMPLES[ref]?.[0]; return at === undefined ? [] : make("word", `w:${ref}`, SENTENCES[at]!); });
  // También las de los mazos propios y los traídos de Anki, si son frases.
  const own = new Map(s.mine.filter((d) => d.lang === lang).flatMap((d) => d.cards.filter((c) => !c.one).map((c): [string, MyCard] => [`${d.id}/${c.id}`, c])));
  const mine = of("mine").flatMap((ref) => { const c = own.get(ref); return c ? line("phrase", `m:${ref}`, c.front, c.back) : []; });
  return takeTurns([lessons, said, mine, words]);
}
