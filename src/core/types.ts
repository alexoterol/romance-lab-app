/** Modelo de contenido. Nada aquí depende de React Native. */

export const LANGS = ["es", "pt", "it", "fr"] as const;
export const UI_LANGS: readonly UiLang[] = ["es", "en", "pt", "it", "fr"];
export type Lang = (typeof LANGS)[number];

/** Las lenguas en las que puede estar la app: la interfaz y las explicaciones. */
export type UiLang = Lang | "en";
/** Los que llevan números o nombres dentro traen las cinco; los demás se buscan en content/traducciones. */
export type Text = { es: string; en: string } & Partial<Record<"pt" | "it" | "fr", string>>;
/**
 * Texto con formas citadas: "{pt noite}" es portugués, "{la noctem}" latín,
 * "{en night}" inglés y "{no a leite}" una forma incorrecta. La pantalla pinta
 * cada una con el color de su lengua y deja oírla; las pruebas revisan su ortografía.
 */
export type Rich = Text;
export type PerLang<T = string> = Record<Lang, T>;

export type Gender = "m" | "f";
export type Level = "A1" | "A2" | "B1" | "B2";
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

/** Palabra muy usada en una lengua que no tiene pareja en las otras tres. */
export interface OwnWord {
  id: string;
  lang: Lang;
  level: Level;
  w: string;
  /** Solo cuando el artículo no lo deja ver. */
  gender?: Gender;
  gloss: Text;
  example: { w: string; es: string; en: string };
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
  /** Por qué pasó y cómo sacarle partido. */
  more: Rich[];
  memo: Rich;
  /** Ids de palabras. En los puentes de terminación se rellena desde el léxico. */
  words: string[];
}

export interface Sentence extends PerLang {
  en: string;
}

export interface TableRow {
  label: Text;
  forms: PerLang;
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
  /** La explicación a fondo, por párrafos. */
  more: Rich[];
  table: TableRow[];
  examples: Sentence[];
  /** Truco para recordarlo. */
  memo: Rich;
  /** Trucos propios de una lengua, cuando `memo` no habla de ella. */
  tips: Partial<PerLang<Rich>>;
}

/** Un acertijo antes de la lección: se resuelve deduciendo, no sabiendo. */
export interface Riddle {
  lang: Lang;
  q: Rich;
  options: Text[];
  answer: number;
  why: Rich;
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
  /** Uno por lengua. */
  riddles: Riddle[];
  /** Lo que hay que llevarse. */
  recap: Rich[];
  /** Algo que hacer fuera de la app. */
  mission: Rich;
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
  /** De dónde sale la confusión, o una imagen para no caer. */
  memo: Rich;
}

/** Una palabra sin puente se cuelga de otra que ya conoces. */
export interface Hook {
  word: string;
  langs: Lang[];
  text: Rich;
}

interface GuideSection {
  title?: Text;
  body: Rich[];
  /** Letra o grupo, cómo suena y palabras para oírlo. */
  sounds?: { spell: string; sound: Rich; say: string[] }[];
}

export interface Guide {
  id: string;
  group: "memory" | "sounds" | "story";
  lang?: Lang;
  title: Text;
  lead: Text;
  sections: GuideSection[];
  /** Qué hacer ahora mismo. */
  now?: Rich;
  sources?: { label: string; url: string }[];
}

export interface Dialogue {
  id: string;
  level: Level;
  title: Text;
  place: Text;
  lines: { who: "A" | "B"; s: Sentence }[];
  questions: { q: Text; options: Text[]; answer: number }[];
  /** En qué fijarse al releerlo. */
  notes: Rich[];
}

/** Un texto para leer y oír, el mismo en las cuatro lenguas y alineado por frases. */
export interface Reading {
  id: string;
  level: Level;
  title: Text;
  lead: Text;
  paras: Sentence[][];
  questions: { q: Text; options: Text[]; answer: number }[];
  notes: Rich[];
  /** Algo que escribir, y cómo podría quedar. */
  task: Text;
  model: Sentence[];
  /** Lo que merece la pena quedarse del texto. */
  keys: Sentence[];
}

/** La misma idea, dicha con cuatro imágenes. */
export interface Idiom extends Sentence {
  id: string;
  group: string;
  level: Level;
  means: Text;
  note: Rich;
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
