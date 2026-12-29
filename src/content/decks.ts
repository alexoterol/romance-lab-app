/** Convierte el diccionario, las frases y los mazos propios en tarjetas de dos caras. */
import { alternate, stubbornOf, type Cards, type DeckItem } from "../core/decks";
import { FREE_IDIOMS, freeLevel } from "../core/access";
import { formOf, glossLang, wordIn } from "../core/exercises";
import type { Dir } from "../core/srs";
import type { MyDeck, Settings } from "../core/state";
import type { Lang, Level, Text, UiLang } from "../core/types";
import { textIn } from "./i18n";
import { EXAMPLES, OWN, PHRASES, SENTENCES, WORDS } from "./generated";
import { concerns } from "../core/rich";
import { FIRST, IDIOM_GROUPS, LEVELS, OWN_TITLE, SITUATIONS, THEMES } from "./deckList";
import { HOOKS } from "./hooks";
import { IDIOMS, READINGS } from "./readings";

export type DeckGroup = "level" | "theme" | "phrase" | "idiom" | "reading" | "own" | "mine" | "saved" | "hard";
export interface Deck { id: string; group: DeckGroup; title: Text; note?: Text; lang: Lang; items: DeckItem[] }

const ORDER: Level[] = ["A1", "A2", "B1", "B2"];
const byLevel = (a: DeckItem, b: DeckItem) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level);
const place = new Map(THEMES.map((d, i) => [d.id, i]));
const start = new Map(FIRST.map((id, i) => [id, i]));
/** Un nivel: primero lo imprescindible, y después un tema detrás de otro. */
function levelItems(items: DeckItem[]): DeckItem[] {
  const at = (x: DeckItem) => (x.kind === "word" ? start.get(x.ref) : undefined);
  const head = items.filter((x) => at(x) !== undefined).sort((a, b) => at(a)! - at(b)!);
  const rest = items.filter((x) => at(x) === undefined).sort((a, b) => (place.get(a.theme) ?? 1.5) - (place.get(b.theme) ?? 1.5));
  return [...head, ...alternate(rest)];
}
const hookMap = new Map<string, typeof HOOKS>();
for (const h of HOOKS) hookMap.set(h.word, [...(hookMap.get(h.word) ?? []), h]);

/** Lo que hay que quedarse de cada lectura. Si ya está en el diccionario, es la misma tarjeta. */
const wordByEs = new Map(WORDS.map((w) => [w.forms.es.full, w.id]));
const keyRef = (es: string) => `lee-${es}`;
const KEYS = [...new Map(READINGS.flatMap((r) => r.keys.map((k) => [k.es, { k, level: r.level }] as const))).values()].filter((x) => !wordByEs.has(x.k.es));

/** Todas las tarjetas de fábrica en una lengua. El reverso va en la que ya se habla o, si no hay, en la de la app. */
export function itemsFor(lang: Lang, st: Pick<Settings, "knows" | "ptVariant">, ui: UiLang): DeckItem[] {
  const from = st.knows.find((l) => l !== lang);
  const means = glossLang(lang, from, ui);
  const side = (s: Record<UiLang, string>) => s[means];
  const gender = (g: "m" | "f") => textIn(g === "m" ? { es: "masculino", en: "masculine" } : { es: "femenino", en: "feminine" }, ui);
  const words = WORDS.map((w): DeckItem => {
    const f = formOf(w, lang, st);
    const ex = EXAMPLES[w.id]?.[0];
    const s = ex === undefined ? undefined : SENTENCES[ex];
    const hidden = f.gender && (!f.article || f.article === "l'" || (lang === "fr" && f.plural)) ? f.gender : undefined;
    const abroad = lang === "pt" && w.ptPT ? (st.ptVariant === "PT" ? w.forms.pt.full : w.ptPT.full) : undefined;
    const hints = [
      hidden ? gender(hidden) : "",
      abroad ? textIn(st.ptVariant === "PT" ? { es: `en Brasil, ${abroad}`, en: `${abroad} in Brazil`, pt: `no Brasil, ${abroad}`, it: `in Brasile, ${abroad}`, fr: `au Brésil, ${abroad}` }
        : { es: `en Portugal, ${abroad}`, en: `${abroad} in Portugal`, pt: `em Portugal, ${abroad}`, it: `in Portogallo, ${abroad}`, fr: `au Portugal, ${abroad}` }, ui) : "",
    ].filter(Boolean);
    const hooks = (hookMap.get(w.id) ?? []).filter((h) => h.langs.includes(lang)).map((h) => h.text);
    return {
      kind: "word", ref: w.id, lang, level: w.level, theme: w.theme, target: f.full,
      gloss: wordIn(w, means, st),
      ...(hints.length ? { hint: hints.join("; ") } : {}),
      ...(s ? { example: { target: s[lang], gloss: side(s) } } : {}),
      ...(hooks.length ? { hooks } : {}),
    };
  });
  const phrases = PHRASES.map((x): DeckItem => ({ kind: "phrase", ref: x.id, lang, level: x.level, theme: x.deck, target: SENTENCES[x.s]![lang], gloss: side(SENTENCES[x.s]!) }));
  const idioms = IDIOMS.map((x): DeckItem => {
    const note = { es: x.note.es, en: x.note.en };
    return { kind: "phrase", ref: x.id, lang, level: x.level, theme: `x-${x.group}`, target: x[lang], gloss: side(x), hint: textIn(x.means, ui), ...(concerns(x.note.es, lang) ? { hooks: [note] } : {}) };
  });
  const keys = KEYS.map(({ k, level }): DeckItem => ({ kind: "phrase", ref: keyRef(k.es), lang, level, theme: "lecturas", target: k[lang], gloss: side(k) }));
  // Estas solo existen en una lengua: el reverso va en la de la app.
  const plain = glossLang(lang, undefined, ui);
  const own = OWN.filter((x) => x.lang === lang).map((x): DeckItem => ({
    kind: "own", ref: x.id, lang, level: x.level, theme: "own", target: x.w, gloss: textIn(x.gloss, plain),
    ...(x.gender ? { hint: gender(x.gender) } : {}),
    example: { target: x.example.w, gloss: textIn(x.example, plain) },
  }));
  const all = [...words, ...phrases, ...idioms, ...keys, ...own];
  const count = new Map<string, number>();
  for (const x of all) for (const k of [`t:${x.target}`, `g:${x.gloss}`]) count.set(k, (count.get(k) ?? 0) + 1);
  for (const x of all) {
    const vague = ([["read", `t:${x.target}`], ["recall", `g:${x.gloss}`]] as [Dir, string][]).filter(([, k]) => count.get(k)! > 1).map(([d]) => d);
    if (vague.length && x.example) x.vague = vague;
  }
  return all;
}

export const itemsOfMine = (d: MyDeck): DeckItem[] => d.cards.map((c): DeckItem => ({
  kind: "mine", ref: `${d.id}/${c.id}`, lang: d.lang, level: "A1", theme: d.id, target: c.front, gloss: c.back,
  ...(c.example ? { example: { target: c.example, gloss: c.exampleBack ?? "" } } : {}),
  ...(c.one ? { one: true as const } : {}),
  ...(c.audio || c.exampleAudio || c.image ? { media: { deck: d.id, audio: c.audio, exampleAudio: c.exampleAudio, image: c.image } } : {}),
}));

/** Mazos que se estudian sin comprar. Lo propio, lo guardado y lo que se resiste no se cierra nunca. */
export function deckIsFree(id: string, mine: Pick<MyDeck, "id">[]): boolean {
  if (id === "due" || id === "saved" || id === "hard" || mine.some((d) => d.id === id)) return true;
  if (id === "own") return false;
  const level = LEVELS.find((l) => l.id === id);
  if (level) return freeLevel(level.level);
  if (id.startsWith("x-")) return id === `x-${FREE_IDIOMS}`;
  const inside = id.startsWith("r-") ? READINGS.filter((r) => r.id === id.slice(2)) : id.startsWith("t-") ? WORDS.filter((w) => w.theme === id.slice(2)) : PHRASES.filter((x) => x.deck === id);
  return inside.length > 0 && inside.every((x) => freeLevel(x.level));
}

/** Los mazos de una lengua. `all` son sus tarjetas de fábrica. */
export function decksFor(lang: Lang, all: DeckItem[], mine: MyDeck[], saved: string[], cards: Cards): Deck[] {
  const words = all.filter((x) => x.kind === "word");
  const own = all.filter((x) => x.kind === "own");
  const byRef = new Map(all.map((x) => [`${x.kind}:${x.ref}`, x]));
  const keysOf = (k: { es: string }) => byRef.get(wordByEs.has(k.es) ? `word:${wordByEs.get(k.es)}` : `phrase:${keyRef(k.es)}`)!;
  const mines = mine.filter((d) => d.lang === lang).map((d): Deck => ({ id: d.id, group: "mine", title: { es: d.name, en: d.name }, lang, items: itemsOfMine(d) }));
  const stars = words.filter((x) => saved.includes(`word:${x.ref}`));
  const hard = stubbornOf([...all, ...mines.flatMap((d) => d.items)], cards);
  return [
    ...(hard.length ? [{ id: "hard", group: "hard" as const, title: { es: "Las que se te resisten", en: "The ones that won't stick" }, lang, items: hard }] : []),
    ...(stars.length ? [{ id: "saved", group: "saved" as const, title: { es: "Las que guardaste", en: "The ones you saved" }, lang, items: stars }] : []),
    ...LEVELS.map((l): Deck => ({ id: l.id, group: "level", title: l.title, note: l.can, lang, items: levelItems([...words.filter((x) => x.theme !== "cultas"), ...own].filter((x) => x.level === l.level)) })),
    ...SITUATIONS.map((d): Deck => ({ id: d.id, group: "phrase", title: d.title, lang, items: all.filter((x) => x.kind === "phrase" && x.theme === d.id) })),
    ...IDIOM_GROUPS.map((d): Deck => ({ id: `x-${d.id}`, group: "idiom", title: d.title, lang, items: all.filter((x) => x.kind === "phrase" && x.theme === `x-${d.id}`) })),
    ...READINGS.map((r): Deck => ({ id: `r-${r.id}`, group: "reading", title: r.title, lang, items: r.keys.map(keysOf) })),
    ...THEMES.map((d): Deck => ({ id: `t-${d.id}`, group: "theme", title: d.title, lang, items: words.filter((x) => x.theme === d.id).sort(byLevel) })),
    { id: "own", group: "own", title: OWN_TITLE[lang], lang, items: [...own].sort(byLevel) },
    ...mines,
  ];
}
