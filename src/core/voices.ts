/**
 * Qué voz del aparato lee cada lengua.
 *
 * La lista llega sin orden fijo y mezcla de todo: voces que necesitan conexión,
 * las robóticas de iOS y las «multilingües», que al leer «el color» o «animal»
 * pueden pasarse al inglés. Aquí se ordenan, para que gane siempre la misma.
 */
import type { Settings } from "./state";
import { UI_LANGS, type Lang, type UiLang } from "./types";

export interface PhoneVoice {
  identifier: string;
  name?: string;
  language: string;
  quality?: string;
  /** Solo en el navegador. */
  localService?: boolean;
}

const flat = (x: string) => x.toLowerCase().replace(/_/g, "-");
export const baseOf = (x: string) => flat(x).split("-")[0]!;
const regionOf = (x: string) => (flat(x).split("-").slice(1).find((y) => /^(?:[a-z]{2}|\d{3})$/.test(y)) ?? "").toUpperCase();

/**
 * Las variedades que se prefieren, de más a menos. «*» son todas las que no se
 * nombran. El español de Estados Unidos va el último: es el que más se escapa al inglés.
 */
const REGIONS: Record<Lang, string[]> = { es: ["MX", "419", "*", "ES", "US"], pt: ["BR", "*", "PT"], it: ["IT", "*"], fr: ["FR", "*", "CA"] };
const regions = (lang: Lang, st: Pick<Settings, "ptVariant">) => (lang === "pt" && st.ptVariant === "PT" ? ["PT", "*", "BR"] : REGIONS[lang]);

/** Las que cambian de lengua solas y las de juguete de Apple. Solo sirven si no hay otra. */
const ODD = /multilingual|eloquence|\b(?:eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

/** Las voces de una lengua, de la mejor a la peor. */
export function voicesFor<V extends PhoneVoice>(all: readonly V[], lang: Lang, st: Pick<Settings, "ptVariant">): V[] {
  const order = regions(lang, st);
  const rank = (v: V): number[] => {
    const at = order.indexOf(regionOf(v.language));
    const id = `${v.identifier} ${v.name ?? ""}`;
    return [
      ODD.test(id) ? 1 : 0,
      at === -1 ? order.indexOf("*") : at,
      // Las de «network» y las del navegador que no son locales callan sin conexión.
      /network/i.test(id) || v.localService === false ? 1 : 0,
      v.quality === "Enhanced" || /premium|enhanced/i.test(id) ? 0 : 1,
    ];
  };
  return all
    .filter((v) => baseOf(v.language) === lang)
    .map((v) => ({ v, r: rank(v) }))
    .sort((a, b) => a.r.map((x, i) => x - b.r[i]!).find((d) => d !== 0) ?? (a.v.identifier < b.v.identifier ? -1 : a.v.identifier > b.v.identifier ? 1 : 0))
    .map((x) => x.v);
}

/** La elegida en Ajustes, si sigue instalada, o la primera. */
export function pickVoice<V extends PhoneVoice>(all: readonly V[], lang: Lang, st: Pick<Settings, "ptVariant" | "voices">): V | undefined {
  const list = voicesFor(all, lang, st);
  return list.find((v) => v.identifier === st.voices?.[lang]) ?? list[0];
}

/**
 * La lengua que se le pide a cada sistema. En Android tiene que ir sin región:
 * con «es-MX» la librería falla por dentro y pone el idioma del teléfono, así que
 * el español podía sonar a inglés. La región ya la lleva la voz.
 */
export const askedLanguage = (v: PhoneVoice, os: string): string => (os === "android" ? baseOf(v.language) : v.language.replace(/_/g, "-"));

/** En el orden de UI_LANGS. */
const PLACE: Record<string, readonly string[]> = Object.fromEntries(`
MX México Mexico México Messico Mexique
ES España Spain Espanha Spagna Espagne
US Estados_Unidos United_States Estados_Unidos Stati_Uniti États-Unis
419 Latinoamérica Latin_America América_Latina America_Latina Amérique_latine
AR Argentina Argentina Argentina Argentina Argentine
CO Colombia Colombia Colômbia Colombia Colombie
CL Chile Chile Chile Cile Chili
PE Perú Peru Peru Perù Pérou
EC Ecuador Ecuador Equador Ecuador Équateur
VE Venezuela Venezuela Venezuela Venezuela Venezuela
BR Brasil Brazil Brasil Brasile Brésil
PT Portugal Portugal Portugal Portogallo Portugal
IT Italia Italy Itália Italia Italie
CH Suiza Switzerland Suíça Svizzera Suisse
FR Francia France França Francia France
CA Canadá Canada Canadá Canada Canada
BE Bélgica Belgium Bélgica Belgio Belgique
`.trim().split("\n").map((l) => { const [code, ...names] = l.replace(/_/g, "\u00a0").split(" "); return [code, names]; }));
export const placeOf = (v: PhoneVoice, ui: UiLang): string => { const r = regionOf(v.language); return PLACE[r]?.[UI_LANGS.indexOf(ui)] ?? r; };
