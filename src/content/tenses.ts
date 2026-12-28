import type { Tense } from "../core/conjugate";
import type { Rich } from "../core/types";
import { t } from "./depth/kit";

/** Cuándo se usa cada tiempo y cómo retener sus terminaciones. */
export const TENSE_NOTES: Record<Tense, { use: Rich; memo: Rich }> = {
  pres: {
    use: t("Lo que pasa ahora y lo que pasa siempre. En francés sirve además para «estoy haciendo», y en italiano, para los planes de mañana.",
      "What's happening now and what always happens. In French it also covers “I'm doing”, and in Italian, plans for tomorrow."),
    memo: t("Para tú, el oeste pone s y el italiano pone i: {es hablas}, {pt falas}, {fr parles}, {it parli}. Para nosotros, busca la m, y en francés, {fr -ons}.",
      "For “you”, the west puts an s and Italian puts an i: {es hablas}, {pt falas}, {fr parles}, {it parli}. For “we”, look for the m, and in French, {fr -ons}."),
  },
  past: {
    use: t("Lo que ocurrió y terminó. Un verbo en español y portugués, dos en italiano y francés. Con «ser», el participio cambia con la persona: {it sono andata}, {fr je suis allée}.",
      "What happened and is over. One verb in Spanish and Portuguese, two in Italian and French. With “to be”, the participle agrees: {it sono andata}, {fr je suis allée}."),
    memo: t("Di la serie portuguesa con la mano: {pt -ei}, yo; {pt -ou}, él. {es Hablé}, {pt falei}; {es habló}, {pt falou}. En italiano y francés, memoriza solo el participio: la otra mitad es el presente de tener.",
      "Say the Portuguese pair with a gesture: {pt -ei}, me; {pt -ou}, him. {pt Falei}, {pt falou}. In Italian and French, memorize only the participle: the other half is the present of “to have”."),
  },
  impf: {
    use: t("El decorado: lo que duraba, lo que se repetía, cómo eran las cosas. Si cabe en una foto, va aquí.",
      "The set: what was going on, what used to happen, how things were. If it fits in a photo, it goes here."),
    memo: t("Una letra latina con tres caras: {es -aba}, {pt -ava}, {it -ava}. El francés no la tiene y usa {fr -ais}, {fr -ait}, {fr -aient}, que suenan igual.",
      "One Latin letter with three faces: {es -aba}, {pt -ava}, {it -ava}. French doesn't have it and uses {fr -ais}, {fr -ait}, {fr -aient}, which all sound the same."),
  },
  fut: {
    use: t("Lo que pasará, las promesas y también las suposiciones: {es serán las ocho}. Al hablar, para los planes se prefiere ir más infinitivo, salvo en italiano.",
      "What will happen, promises, and also guesses: {es serán las ocho}, it must be eight. In speech, plans usually take “going to”, except in Italian."),
    memo: t("Son el infinitivo y el presente de haber pegados: {fr parler} y {fr ai}, {fr parlerai}. Los irregulares deforman la raíz y nunca la terminación.",
      "They're the infinitive and the present of “to have” stuck together: {fr parler} plus {fr ai}, {fr parlerai}. Irregulars bend the stem and never the ending."),
  },
  cond: {
    use: t("Lo que pasaría, y la manera amable de pedir y aconsejar. Es la otra mitad de las frases con si.",
      "What would happen, and the kind way to ask and advise. It's the other half of sentences with “if”."),
    memo: t("Raíz del futuro con terminación de imperfecto: {es hablaría}, {pt falaria}, {fr parlerais}. El italiano va aparte: {it -ei}, {it -esti}, {it -ebbe}.",
      "The future's stem with the imperfect's ending: {es hablaría}, {pt falaria}, {fr parlerais}. Italian goes its own way: {it -ei}, {it -esti}, {it -ebbe}."),
  },
  subj: {
    use: t("Lo que quieres, temes o dudas, y todavía no es un hecho. También las órdenes negativas y las de respeto.",
      "What you want, fear or doubt, and isn't a fact yet. Also negative commands and polite ones."),
    memo: t("Cruza la vocal: -ar toma e, -er e -ir toman a. {es Hablo}, {es hable}; {es vendo}, {es venda}. Para los irregulares, parte de la forma de yo.",
      "Cross the vowel: -ar takes e, -er and -ir take a. {es Hablo}, {es hable}; {es vendo}, {es venda}. For irregulars, start from the “I” form."),
  },
};
