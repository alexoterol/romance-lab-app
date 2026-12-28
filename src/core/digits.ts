/**
 * Los números, en letra. El reconocedor escribe «a las 7» o «cuesta 25 €» cuando
 * alguien dice «a las siete» o «cuesta veinticinco euros»: antes de comparar, se
 * deshace.
 */
import type { Lang } from "./types";

const w = (s: string) => s.split(" ");
const SMALL: Record<Lang, string[]> = {
  es: w("cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve"),
  pt: w("zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove"),
  it: w("zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove"),
  fr: w("zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf"),
};
const TENS: Record<Lang, string[]> = {
  es: w("- - veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa"),
  pt: w("- - vinte trinta quarenta cinquenta sessenta setenta oitenta noventa"),
  it: w("- - venti trenta quaranta cinquanta sessanta settanta ottanta novanta"),
  fr: w("- - vingt trente quarante cinquante soixante soixante quatre-vingt quatre-vingt"),
};
const HUNDREDS: Partial<Record<Lang, string[]>> = {
  es: w("- ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos"),
  pt: w("- cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos"),
};

/** Hasta 9.999, que alcanza para precios y años. */
export function inWords(n: number, lang: Lang): string {
  const small = SMALL[lang][n];
  if (small) return small;
  const say = (x: number) => inWords(x, lang);
  if (n < 100) {
    const ten = Math.floor(n / 10);
    const one = n % 10;
    const name = TENS[lang][ten]!;
    if (lang === "fr") {
      // 71 es sesenta y once; 91, cuatro veintes y once.
      const rest = ten === 7 || ten === 9 ? one + 10 : one;
      if (!rest) return ten === 8 ? "quatre-vingts" : name;
      return ten < 8 && one === 1 ? `${name} et ${say(rest)}` : `${name}-${say(rest)}`;
    }
    if (!one) return name;
    if (lang === "it") return `${one === 1 || one === 8 ? name.slice(0, -1) : name}${one === 3 ? "tré" : say(one)}`;
    return `${name} ${lang === "es" ? "y" : "e"} ${say(one)}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    if (lang === "it") return `${h > 1 ? say(h) : ""}cento${rest ? say(rest) : ""}`;
    if (lang === "fr") return `${h > 1 ? `${say(h)} ` : ""}cent${h > 1 && !rest ? "s" : ""}${rest ? ` ${say(rest)}` : ""}`;
    if (n === 100) return lang === "es" ? "cien" : "cem";
    return `${HUNDREDS[lang]![h]}${rest ? `${lang === "pt" ? " e" : ""} ${say(rest)}` : ""}`;
  }
  if (n < 10_000) {
    const k = Math.floor(n / 1000);
    const rest = n % 1000;
    if (lang === "it") return `${k > 1 ? `${say(k)}mila` : "mille"}${rest ? say(rest) : ""}`;
    const glue = lang === "pt" && (rest < 100 || rest % 100 === 0) ? " e " : " ";
    return `${k > 1 ? `${say(k)} ` : ""}${lang === "fr" ? "mille" : "mil"}${rest ? glue + say(rest) : ""}`;
  }
  return String(n);
}

const AND: Record<Lang, string> = { es: "y", pt: "e", it: "e", fr: "" };
/** Y media, y cuarto. Lo demás se lee tal cual. */
const PAST: Record<Lang, Record<string, string>> = {
  es: { "15": "y cuarto", "30": "y media" },
  pt: { "15": "e quinze", "30": "e meia" },
  it: { "15": "e un quarto", "30": "e mezza" },
  fr: { "15": "et quart", "30": "et demie" },
};
const SIGNS: Record<Lang, [RegExp, string][]> = {
  es: [[/€/g, " euros"], [/%/g, " por ciento"]],
  pt: [[/€/g, " euros"], [/%/g, " por cento"], [/R\$\s?(\d+)/g, "$1 reais"]],
  it: [[/€/g, " euro"], [/%/g, " per cento"]],
  fr: [[/€/g, " euros"], [/%/g, " pour cent"]],
};
/** Uno, un, una: por escrito, «1» no dice cuál. */
const FACES: Record<Lang, [RegExp, string][][]> = {
  es: [[[/uno\b/g, "una"], [/cientos\b/g, "cientas"]], [[/veintiuno\b/g, "veintiún"], [/uno\b/g, "un"]]],
  pt: [[[/\bum\b/g, "uma"], [/\bdois\b/g, "duas"], [/entos\b/g, "entas"]]],
  it: [[[/uno\b/g, "una"]], [[/uno\b/g, "un"]]],
  fr: [[[/\bun\b/g, "une"]]],
};

/** Las maneras de leer un texto con cifras. Sin cifras, solo la suya. */
export function readings(text: string, lang: Lang): string[] {
  if (!/\d/.test(text)) return [text];
  let x = SIGNS[lang].reduce((a, [from, to]) => a.replace(from, to), text);
  // 7:30, 7.30, 7h30 y 7 h.
  x = x.replace(/\b(\d{1,2})(?:[:.](\d{2})\b|\s?h\s?(\d{2})?\b)/g, (_, h: string, a?: string, b?: string) => {
    const min = a ?? b ?? "00";
    const hour = lang === "fr" ? `${h} heures` : h;
    return min === "00" ? hour : `${hour} ${PAST[lang][min] ?? `${AND[lang]} ${Number(min)}`}`;
  });
  // 1.500 y 1 500 son mil quinientos.
  x = x.replace(/\b(\d)[.\u00a0\u202f ](\d{3})\b/g, "$1$2");
  const faces = FACES[lang].map((swap) => x.replace(/\d+/g, (n) => swap.reduce((a, [from, to]) => a.replace(from, to), inWords(Number(n), lang))));
  const all = [x.replace(/\d+/g, (n) => inWords(Number(n), lang)), ...faces];
  // «20 anni» se dice «vent'anni».
  return lang === "it" && / anni\b/.test(x) ? [...all, all[0]!.replace(/[aio] anni\b/g, "'anni")] : all;
}
