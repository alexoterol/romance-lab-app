/**
 * Qué explicar cuando una palabra no se entiende. Los sonidos ya están contados en
 * las guías de pronunciación: aquí solo se dice en qué palabras aparece cada uno,
 * con lo que más cuesta a quien viene de otra de las cuatro delante.
 */
import { FRENCH_ER_SOUNDED, hasSilentEnt } from "../core/sounds";
import { bare } from "../core/spoken";
import type { Lang, Rich } from "../core/types";
import { t } from "./depth/kit";
import { SOUNDS } from "./guides/sounds";

type When = RegExp | ((w: string) => boolean);
const V = "aeiouáéíóúàèìòùâêîôûãõëïüœ";
/** Las terminaciones mudas de los verbos franceses no tienen nasal: «étudient». */
const said = (w: string) => (hasSilentEnt(w) ? w.slice(0, -3) : w);

/** «Bien» y «vient» llevan la nasal de «vin»; «patience» y «client», la de «blanc». */
const likeBien = (w: string) => /[iy]ens?$|^bien|^(?:re|de|main|con|sou|par|ob)?[vt]ien[td]/.test(w);
/** Aquí la i se pronuncia: «farmacia», «energia», «biologia». */
const soundedI = /(?:farmaci|energi|allergi|bugi|magi|nostalgi|strategi|ologi)a$/;

/** `spell` es la entrada de la guía. */
export const TIP_MAP: Record<Lang, [spell: string, when: When][]> = {
  pt: [
    ["ão", /ão/], ["õe", /õe/], ["ã", /ã(?!o)/], ["lh", /lh/], ["nh", /nh/], ["r-, rr", /^r|rr/], ["j, ge, gi", /j|g[eiéêí]/],
    ["ch, x", /ch|^x|[ae]ix/], ["em, ens", /(?:em|ém|ens|éns)$/], ["im, um", /(?:im|ins|um|uns)$/], ["s", new RegExp(`[${V}]s[${V}]`)],
    ["ti, te", /ti|tes?$/], ["di, de", /di|des?$/], ["-l", /[aeiouéóá]l$/], ["-o", /[^ã]os?$/], ["-e", /es?$/],
  ],
  it: [
    ["gli", /gli/], ["gn", /gn/], ["sch", /sch/], ["sce, sci", /sc[eièéì]/], ["cia, cio", (w) => /(?<!s)ci[aoùu]/.test(w) && !soundedI.test(w)], ["gia, gio", (w) => /gi[aoùu]/.test(w) && !soundedI.test(w)], ["che, chi", /(?<!s)ch/],
    ["ce, ci", /(?<!s)c[eièéì]/], ["ghe, ghi", /gh/], ["ge, gi", /g[eièéì]/], ["z", /z/], ["dobles", /([bcdfglmnprstv])\1/], ["h-", /^h/],
  ],
  fr: [
    ["u", /(?<![aeoéœqg])[uûù](?![inmy])|(?<![aeoéœqg])u[nm]e/], ["on", (w) => /o[nm](?![aeiouyéèêàânmh])/.test(said(w))],
    ["in, ain, un", (w) => /[iyu][nm](?![aeiouyéèêàânmh])/.test(said(w)) || likeBien(w)], ["an, en", (w) => /[ae][nm](?![aeiouyéèêàânmh])/.test(said(w)) && !likeBien(w)],
    ["eu, œu", /eu|œu/], ["ill", (w) => /ill(?=e|$)|[aeu]il$/.test(w) && !/^(?:v|m|tranqu)ille/.test(w)], ["oi", /oi/], ["j, ge, gi", /j|g[eiéèê]/], ["ch", /ch/], ["gn", /gn/],
    ["r", /^r|[^aeiouyéèêâ]r|rr/], ["-ent", hasSilentEnt], ["ou", /ou|où/], ["au, eau", /au/], ["-d, -p, -s, -t, -x", /^(?!(?:sept|huit|fils|dix|six|bus|sens|tous|cet|net|août|mars|ours|cap|os)$).{2,}[stdxp]$/],
    ["é, -er, -ez", (w) => /é|er$|ez$/.test(w) && !FRENCH_ER_SOUNDED.test(w)], ["ai, è, ê", /ai(?![nl])|è|ê/], ["h", /^h/], ["-e", /[^aeiouyéèêâ]es?$/],
  ],
  es: [
    ["r / rr", /^r|rr/], ["j, ge, gi", /j|g[eiéí]/], ["ñ", /ñ/], ["ll, y", /ll|y[aeiouáéíóú]/], ["b, v", /v/], ["h", /^h/], ["u", /[qg]u[eiéí]/],
  ],
};

const found = new Map(SOUNDS.flatMap((g) => g.sections.flatMap((x) => (x.sounds ?? []).map((y) => [`${g.lang}:${y.spell}`, y.sound] as const))));
/** La guía explica las dobles con parejas; para una palabra cualquiera hace falta la regla. */
const DOUBLES = t("Quédate un instante en la doble: dura el doble que la sencilla", "Hold the double for a moment: it lasts twice as long as a single one");
export const soundOf = (lang: Lang, spell: string): Rich | undefined => (spell === "dobles" ? DOUBLES : found.get(`${lang}:${spell}`));

export interface Tip { word: string; spell: string; sound: Rich }
const hits = (when: When, w: string) => (typeof when === "function" ? when(w) : when.test(w));

/** Un consejo por palabra y sin repetir ninguno. */
export function tipsFor(words: readonly string[], lang: Lang, limit = 2): Tip[] {
  const out: Tip[] = [];
  for (const x of words) {
    if (out.length === limit) break;
    const word = bare(x);
    // El artículo pegado no es el problema: «l'homme» se mira desde la h.
    const w = word.toLowerCase().replace(/^(?:[cdjlmnst]|qu|un|dell|all|nell|sull)['’]/, "");
    const hit = TIP_MAP[lang].find(([spell, when]) => hits(when, w) && !out.some((y) => y.spell === spell));
    const sound = hit && soundOf(lang, hit[0]);
    if (sound) out.push({ word, spell: hit[0], sound });
  }
  return out;
}
/** La guía de pronunciación de una lengua. */
export const soundGuide = (lang: Lang): string => SOUNDS.find((g) => g.lang === lang)!.id;
