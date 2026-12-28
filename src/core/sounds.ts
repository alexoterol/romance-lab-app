/**
 * Claves de sonido, aproximadas.
 *
 * El reconocedor de voz contesta por escrito, y la escritura no es lo que hay que
 * comparar: «il chante» e «ils chantent» suenan igual, y también «tuvo» y «tubo» u
 * «ho» y «o». Dar por mala una frase porque el teléfono eligió la otra grafía sería
 * un fallo de la app. Por eso las dos partes se reducen a una clave que guarda lo
 * que se oye. No es una transcripción fonética: basta con que coincida cuando dos
 * grafías suenan igual, y que no coincida cuando no.
 */
import { stripAccents } from "./text";
import type { Lang } from "./types";

type Rule = readonly [RegExp, string];
const apply = (w: string, rules: readonly Rule[]) => rules.reduce((x, [a, b]) => x.replace(a, b), w);

/** Las mayúsculas son sonidos sin letra propia: así una regla no pisa lo que hizo otra. */
const SPANISH: readonly Rule[] = [
  [/ñ/g, "N"],
  [/ch/g, "C"],
  [/h/g, ""],
  [/ll/g, "Y"],
  [/y(?=[aeiouáéíóú])/g, "Y"],
  [/y/g, "i"],
  [/qu(?=[eiéí])/g, "k"],
  [/gu(?=[eiéí])/g, "G"],
  [/g(?=[eiéí])/g, "j"],
  // Con seseo o sin él, «cine» está bien dicho.
  [/z|c(?=[eiéí])/g, "s"],
  [/c/g, "k"],
  [/v/g, "b"],
];

const PORTUGUESE: readonly Rule[] = [
  [/lh/g, "L"],
  [/nh/g, "N"],
  [/ch/g, "X"],
  [/h/g, ""],
  [/(ão|am)$/g, "W"],
  [/ão/g, "W"],
  [/ões$/g, "Os"],
  [/ã/g, "A"],
  [/(em|ém|êm)$/g, "E"],
  [/qu(?=[eiéêí])/g, "k"],
  [/gu(?=[eiéêí])/g, "G"],
  [/g(?=[eiéêí])/g, "j"],
  [/ç|ss|c(?=[eiéêí])/g, "S"],
  [/^s|(?<=[nlr])s/g, "S"],
  [/z$/g, "s"],
  [/c/g, "k"],
];

const ITALIAN: readonly Rule[] = [
  [/ch/g, "k"],
  [/gh/g, "G"],
  [/h/g, ""],
  [/qu/g, "ku"],
  [/c(?=[^eièéì]|$)/g, "k"],
];

/** El -ent final calla en «ils chantent» y suena en «lentement». */
const FRENCH_SOUNDED_ENT =
  /(?:m|[vt]i|cli|pati|ori|arg|^ag|éni|édi|souv|cont|moy|prés|différ|réc|acc|tal|urg|évid|abs|innoc|sc|cid|sid|serp|^(?:trans|ap)?par|viol|cell|(?:ell|gl|il)ig|pét|man|tin|équ|val|insol|rud|^[vcldst])ent$/;
const FRENCH_VERB_IN_MENT = /^(?:aim|ferm|form|dorm|nomm|fum|calm|confirm|consomm)ent$/;

/** Sí en «écrivent» y «étudient»; no en «argent» ni «vraiment». */
export function hasSilentEnt(word: string): boolean {
  return (
    word.length > 3 &&
    word.endsWith("ent") &&
    (!FRENCH_SOUNDED_ENT.test(word) || FRENCH_VERB_IN_MENT.test(word))
  );
}

/** Las que se saltan las reglas. */
const FRENCH_WORDS: Readonly<Record<string, string>> = {
  est: "E",
  es: "E",
  et: "E",
  ai: "E",
  eu: "y",
  les: "lE",
  des: "dE",
  mes: "mE",
  tes: "tE",
  ses: "sE",
  ces: "sE",
  sept: "sEt",
  huit: "yit",
  y: "i",
  cet: "sEt",
  sens: "sAs",
  tous: "tU",
  doigt: "dwa",
  doigts: "dwa",
  vingt: "v5",
  cinq: "s5k",
  six: "sis",
  dix: "dis",
  fils: "fis",
  bus: "bys",
  ville: "vil",
  villes: "vil",
  mille: "mil",
  femme: "fam",
  femmes: "fam",
  monsieur: "m2si2",
  // Lo que queda de una elisión: j'ai, c'est, qu'il.
  c: "s",
  j: "Z",
  qu: "k",
};

/** En estas la r suena: «mer», «hiver». */
export const FRENCH_ER_SOUNDED = /^(?:m|f|v|ch|hi|hiv|am|enf)ers?$/;

const FRENCH: readonly Rule[] = [
  [/î/g, "i"],
  [/û/g, "u"],
  [/c(?=eu)/g, "X"],
  [/eaux?$|aux?$/g, "o"],
  [/eau|au|ô/g, "o"],
  [/ou|où/g, "U"],
  [/œu|eu/g, "2"],
  [/o[iî]/g, "wa"],
  [/oy(?=[aeiouéèU2oE])/g, "waY"],
  [/ay(?=[aeiouéèU2oE])/g, "EY"],
  [/ouill/g, "UY"],
  [/(a|e|E|2|U)ill/g, "$1Y"],
  [/ill(?=e|$|E)/g, "iY"],
  [/(a|e|2)il$/g, "$1Y"],
  [/gn/g, "J"],
  [/ch/g, "S"],
  [/ph/g, "f"],
  [/qu/g, "k"],
  [/gu(?=[eiéèêE])/g, "G"],
  [/g(?=[eiéèêyE])/g, "Z"],
  [/Ze(?=[aoU])/g, "Z"],
  [/j/g, "Z"],
  [/ç|ss|sc(?=[eiéèêyE])|c(?=[eiéèêyE])/g, "X"],
  [/c|k/g, "k"],
  [/([aeiouyéèêE2U])s(?=[aeiouyéèêE2UA5O])/g, "$1z"],
  [/s/g, "X"],
  [/h/g, ""],
  // Nasales: la n solo es consonante si detrás viene una vocal u otra n.
  [/(?:ai|ei|i|y|u|E)[nm](?![aeiouyéèêEnm2U])/g, "5"],
  [/(?:a|e)[nm](?![aeiouyéèêEnm2U])/g, "A"],
  [/o[nm](?![aeiouyéèêEnm2U])/g, "O"],
  [/ie5|iA$/g, "i5"],
  [/ai|ei|[éèêë]/g, "E"],
  [/u/g, "y"],
  // La e ante consonante doble, o final que suena.
  [/e(?=([bdfgklmnprtX])\1)/g, "E"],
  [/e(?=[rlfkt]$)/g, "E"],
  [/([a-zA-Z])\1/g, "$1"],
  [/e/g, ""],
];

function frenchKey(word: string): string {
  const special = FRENCH_WORDS[word];
  if (special) return special.replace(/s/g, "X").replace(/zX/g, "z");

  let w = word.replace(/oeu/g, "œu");
  if (hasSilentEnt(w)) {
    w = w.slice(0, -3) + "e";
  }
  // parler, parlez, parlé, parlée, parlait: acaban igual.
  if (!FRENCH_ER_SOUNDED.test(w)) {
    w = w.replace(/(.)(?:ers?|ez|ée?s?|ais|a[iî]t|aie|aient|ai|et|ès|ets)$/, "$1E");
  }
  w = w.replace(/(.)s$/, "$1");
  const muteE = /(.)e$/.test(w);
  if (muteE) w = w.slice(0, -1) + "e#";
  else w = w.replace(/(?<=..)g?[tdpxzs]+$/, "");
  w = w.replace(/#$/, "");

  // La e muda protege a la consonante: «verte» acaba en t y «vert» no.
  return apply(w, FRENCH);
}

/** Una palabra reducida a lo que se oye. */
export function soundKey(word: string, lang: Lang): string {
  const w = word.normalize("NFC").toLowerCase();
  if (!w) return "";
  switch (lang) {
    case "es":
      return stripAccents(apply(w, SPANISH));
    case "pt":
      return stripAccents(apply(w, PORTUGUESE));
    case "it":
      return stripAccents(apply(w, ITALIAN));
    case "fr":
      return stripAccents(frenchKey(w));
  }
}
