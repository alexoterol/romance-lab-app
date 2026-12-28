/** En qué lengua está un texto, por las palabras que la app ya conoce. */
import type { Guess } from "../core/apkg";
import { LANGS, type Lang } from "../core/types";
import { OWN, SENTENCES, WORDS } from "./generated";

type Tongue = Lang | "en";
const ALL: Tongue[] = [...LANGS, "en"];
const tokens = (t: string) => t.toLowerCase().normalize("NFC").replace(/[’']/g, "' ").match(/[\p{L}]+'?/gu) ?? [];

let known: Map<string, Tongue[]> | null = null;
function build() {
  const sets = new Map<Tongue, Set<string>>(ALL.map((l) => [l, new Set()]));
  const add = (l: Tongue, t: string) => tokens(t).forEach((x) => sets.get(l)!.add(x));
  for (const w of WORDS) { for (const l of LANGS) add(l, w.forms[l].full); add("en", w.en); }
  for (const s of SENTENCES) { for (const l of LANGS) add(l, s[l]); add("en", s.en); }
  for (const o of OWN) add(o.lang, `${o.w} ${o.example.w}`);
  known = new Map();
  for (const [l, set] of sets) for (const t of set) known.set(t, [...(known.get(t) ?? []), l]);
  return known;
}

/** Letras que solo usa una de las cinco. Pesan cuando la palabra no está en el léxico. */
const LETTERS: [RegExp, Tongue][] = [[/[ñ¿¡]/, "es"], [/[ãõ]/, "pt"], [/[êôç]/, "pt"], [/[ìòù]/, "it"], [/[œûîëïç]/, "fr"], [/[èà]/, "fr"], [/[èà]/, "it"]];

/** null si no se parece a ninguna, o si dos quedan empatadas. */
export const guessTongue: Guess = (text) => {
  const map = known ?? build();
  const words = tokens(text).slice(0, 3000);
  if (!words.length) return null;
  const score = new Map<Tongue, number>(ALL.map((l) => [l, 0]));
  let hits = 0;
  for (const w of words) {
    const langs = map.get(w);
    if (langs) hits++;
    // Una palabra que solo existe en una lengua dice mucho; «a», casi nada.
    for (const l of langs ?? []) score.set(l, score.get(l)! + 1 / langs!.length ** 2);
    if (!langs) for (const [r, l] of LETTERS) if (r.test(w)) score.set(l, score.get(l)! + 0.3);
  }
  const [a, b] = [...score].sort((x, y) => y[1] - x[1]);
  if (hits < words.length * 0.2 || a![1] <= b![1] * 1.15) return null;
  return a![0];
};
