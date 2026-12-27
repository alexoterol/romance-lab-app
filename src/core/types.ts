/** Modelo de contenido. Nada aquí depende de React Native. */

export const LANGS = ["es", "pt", "it", "fr"] as const;
export type Lang = (typeof LANGS)[number];

/** Idioma de la interfaz y de las explicaciones. */
export type UiLang = "es" | "en";
export type Text = Record<UiLang, string>;
export type PerLang<T = string> = Record<Lang, T>;

export type Gender = "m" | "f";
export type Level = "A1" | "A2" | "B1";
export type Pos = "n" | "v" | "adj" | "adv" | "num";

export interface WordForm {
  /** Forma tal como se muestra, con artículo si es sustantivo: "l'albero". */
  full: string;
  /** Sin artículo: "albero". */
  bare: string;
  article?: string;
  gender?: Gender;
  plural?: boolean;
}

export interface Word {
  id: string;
  forms: PerLang<WordForm>;
  en: string;
  pos: Pos;
  theme: string;
  level: Level;
  /** Étimo latino, cuando es seguro. */
  latin?: string;
  /** Lenguas cuya palabra tiene otro origen. Solo se informa junto a `latin`. */
  otherOrigin?: Lang[];
  /** Forma usada en Portugal cuando difiere de la brasileña. */
  ptPT?: WordForm;
  /** Grupo de terminación, para los cognados cultos. */
  ending?: string;
}

export interface Bridge {
  id: string;
  kind: "sound" | "ending";
  latin?: string;
  /** Cómo se ve la correspondencia: ch / it / tt / it. */
  seg: PerLang;
  /** Expresión regular que localiza el segmento dentro de la palabra. */
  mark: PerLang;
  title: Text;
  text: Text;
  exception?: Text;
  /** Ids de palabras. En los puentes de terminación se rellena desde el léxico. */
  words: string[];
}

export interface Sentence extends PerLang {
  en: string;
}

export interface GrammarRow {
  id: string;
  title: Text;
  /** El patrón en cada lengua, sin traducir: "el libro → los libros". */
  forms: PerLang;
  text: Text;
  example: Sentence;
  /** Advertencia breve. */
  watch?: Text;
}

export interface Cloze {
  id: string;
  lang: Lang;
  /** Frase con "___" en el hueco. */
  sentence: string;
  options: string[];
  answer: string;
  meaning: Text;
  why: Text;
}

export interface Unit {
  id: string;
  n: number;
  level: Level;
  title: Text;
  intro: Text;
  rows: GrammarRow[];
  drills: Cloze[];
  /** Palabras que se estrenan en la unidad. */
  words: string[];
}

export interface FalseFriend {
  id: string;
  lang: Lang;
  word: string;
  /** Qué parece que significa, desde el español. */
  looksLike: Text;
  means: Text;
  /** Cómo se dice en esa lengua lo que parecía. */
  instead: string;
}

export interface Dialogue {
  id: string;
  level: Level;
  title: Text;
  place: Text;
  lines: { who: "A" | "B"; s: Sentence }[];
  questions: { q: Text; options: Text[]; answer: number }[];
}

export interface Exam {
  id: string;
  lang: Lang;
  name: string;
  by: string;
  levels: string;
  validity: Text;
  note: Text;
  source: string;
}
