import type { Lang, PerLang } from "./types";

/**
 * Conjugador de las cuatro lenguas.
 *
 * Los verbos regulares salen de las reglas; los irregulares declaran solo lo
 * que se sale de ellas. `past` es el tiempo que se usa al hablar para algo
 * terminado: simple en español y portugués, compuesto en italiano y francés.
 */
export const TENSES = ["pres", "past", "impf", "fut", "cond", "subj"] as const;
export type Tense = (typeof TENSES)[number];

/** Seis personas. En portugués la quinta es "vocês", con la forma de la sexta. */
export type Six = [string, string, string, string, string, string];

export interface VerbSpec {
  inf: string;
  /** Raíz de las formas con acento en la raíz: puedo, puedes, puede, pueden. */
  boot?: string;
  /** Primera persona del presente, si es irregular: tengo, faço. */
  yo?: string;
  pres?: string;
  /** Raíz fuerte del pretérito (tuv-, fiz-) o las seis formas. */
  past?: string;
  impf?: string;
  /** Raíz de futuro y condicional: tendr-, viendr-. */
  fut?: string;
  /** Raíz del subjuntivo o las seis formas. */
  subj?: string;
  /** Participio, para italiano y francés. */
  part?: string;
  aux?: "be";
  /** Italiano: verbos como capire. */
  isc?: boolean;
}

const six = (list: string): Six => list.trim().split(/\s+/) as Six;
const isSix = (v: string | undefined): v is string => !!v && v.trim().includes(" ");
const add = (stem: string, endings: string): Six => six(endings).map((e) => stem + (e === "-" ? "" : e)) as Six;

// ── Español ────────────────────────────────────────────────────────────────
function es(v: VerbSpec): Record<Tense, Six> {
  const cls = v.inf.slice(-2).replace("í", "i") as "ar" | "er" | "ir";
  const st = v.inf.slice(0, -2);
  const boot = v.boot ?? st;
  // c, g y z se reescriben ante e para conservar el sonido.
  const soft = (x: string) => (cls === "ar" ? x.replace(/c$/, "qu").replace(/g$/, "gu").replace(/z$/, "c") : x);
  const E = { ar: "o as a amos áis an", er: "o es e emos éis en", ir: "o es e imos ís en" }[cls];
  const pres = isSix(v.pres)
    ? six(v.pres)
    : (six(E).map((e, i) => (i === 3 || i === 4 ? st : boot) + e) as Six);
  if (v.yo) pres[0] = v.yo;
  let past: Six;
  if (isSix(v.past)) past = six(v.past);
  else if (v.past) past = add(v.past, "e iste o imos isteis ieron");
  else if (cls === "ar") past = add(st, "é aste ó amos asteis aron").map((f, i) => (i === 0 ? soft(st) + "é" : f)) as Six;
  else past = add(st, "í iste ió imos isteis ieron");
  const impf = isSix(v.impf)
    ? six(v.impf)
    : cls === "ar"
      ? add(st, "aba abas aba ábamos abais aban")
      : add(st, "ía ías ía íamos íais ían");
  const f = v.fut ?? v.inf;
  const S = cls === "ar" ? "e es e emos éis en" : "a as a amos áis an";
  const subj = isSix(v.subj)
    ? six(v.subj)
    : (six(S).map((e, i) => soft(v.subj ?? (v.yo ? v.yo.slice(0, -1) : i === 3 || i === 4 ? st : boot)) + e) as Six);
  return { pres, past, impf, fut: add(f, "é ás á emos éis án"), cond: add(f, "ía ías ía íamos íais ían"), subj };
}

// ── Portugués ──────────────────────────────────────────────────────────────
function pt(v: VerbSpec): Record<Tense, Six> {
  const cls = v.inf.slice(-2) as "ar" | "er" | "ir";
  const st = v.inf.slice(0, -2);
  // Ante e: chego → cheguei, começo → comecei. La ç solo pierde la cedilla.
  const soft = (x: string) =>
    cls !== "ar" ? x : /ç$/.test(x) ? x.slice(0, -1) + "c" : x.replace(/c$/, "qu").replace(/g$/, "gu");
  const E = { ar: "o as a amos ais am", er: "o es e emos eis em", ir: "o es e imos is em" }[cls] ?? "o es e emos eis em";
  const pres = isSix(v.pres) ? six(v.pres) : add(st, E);
  if (v.yo) pres[0] = v.yo;
  const P = { ar: "ei aste ou amos astes aram", er: "i este eu emos estes eram", ir: "i iste iu imos istes iram" }[cls];
  const past = isSix(v.past) ? six(v.past) : add(st, P ?? "");
  if (!isSix(v.past) && cls === "ar") past[0] = soft(st) + "ei";
  const impf = isSix(v.impf)
    ? six(v.impf)
    : cls === "ar"
      ? add(st, "ava avas ava ávamos áveis avam")
      : add(st, "ia ias ia íamos íeis iam");
  const f = v.fut ?? v.inf;
  const S = cls === "ar" ? "e es e emos eis em" : "a as a amos ais am";
  const subj = isSix(v.subj) ? six(v.subj) : add(soft(v.subj ?? (v.yo ? v.yo.slice(0, -1) : st)), S);
  const out = { pres, past, impf, fut: add(f, "ei ás á emos eis ão"), cond: add(f, "ia ias ia íamos íeis iam"), subj };
  // "vocês" toma la tercera persona del plural.
  for (const k of TENSES) out[k][4] = out[k][5];
  return out;
}

// ── Italiano ───────────────────────────────────────────────────────────────
function it(v: VerbSpec): Record<Tense, Six> {
  const cls = v.inf.slice(-3) as "are" | "ere" | "ire";
  const st = v.inf.slice(0, -3);
  // Ante i o e: pago → paghi, mangio → mangi, comincio → cominci.
  const join = (x: string, e: string) => {
    if (cls !== "are" || !/^[ie]/.test(e)) return x + e;
    if (/[cg]$/.test(x)) return x + "h" + e;
    if (/[cg]i$/.test(x)) return x.slice(0, -1) + e;
    return x + e;
  };
  const isc = (i: number) => (v.isc && i !== 3 && i !== 4 ? st + "isc" : st);
  const E = { are: "o i a iamo ate ano", ere: "o i e iamo ete ono", ire: "o i e iamo ite ono" }[cls];
  const pres = isSix(v.pres) ? six(v.pres) : (six(E).map((e, i) => join(isc(i), e)) as Six);
  const impf = isSix(v.impf) ? six(v.impf) : add(v.impf ?? v.inf.slice(0, -2), "vo vi va vamo vate vano");
  const f = v.fut ?? (cls === "are" ? join(st, "er") : v.inf.slice(0, -1));
  const S = cls === "are" ? "i i i iamo iate ino" : "a a a iamo iate ano";
  const subj = isSix(v.subj) ? six(v.subj) : (six(S).map((e, i) => join(isc(i), e)) as Six);
  const part = v.part ?? st + { are: "ato", ere: "uto", ire: "ito" }[cls];
  const aux = v.aux ? "sono sei è siamo siete sono" : "ho hai ha abbiamo avete hanno";
  const past = six(aux).map((a, i) => `${a} ${v.aux && i > 2 ? part.slice(0, -1) + "i" : part}`) as Six;
  return { pres, past, impf, fut: add(f, "ò ai à emo ete anno"), cond: add(f, "ei esti ebbe emmo este ebbero"), subj };
}

// ── Francés ────────────────────────────────────────────────────────────────
function fr(v: VerbSpec): Record<Tense, Six> {
  const st = v.inf.slice(0, -2);
  const join = (x: string, e: string) => {
    if (/g$/.test(x) && /^[ao]/.test(e) && v.inf.endsWith("ger")) return x + "e" + e;
    if (/c$/.test(x) && /^[ao]/.test(e) && v.inf.endsWith("cer")) return x.slice(0, -1) + "ç" + e;
    return x + e;
  };
  const E = v.inf.endsWith("er") ? "e es e ons ez ent" : "s s - ons ez ent";
  const pres = isSix(v.pres) ? six(v.pres) : (six(E).map((e) => join(st, e === "-" ? "" : e)) as Six);
  const nous = v.impf ?? pres[3].replace(/ons$/, "").replace(/ge$/, "g").replace(/ç$/, "c");
  const impf = six("ais ais ait ions iez aient").map((e) => join(nous, e)) as Six;
  const f = v.fut ?? v.inf.replace(/e$/, "");
  const ils = pres[5].replace(/ent$/, "");
  const subj = isSix(v.subj)
    ? six(v.subj)
    : (six("e es e ions iez ent").map((e, i) => (v.subj ?? (i === 3 || i === 4 ? nous : ils)) + e) as Six);
  const part = v.part ?? st + (v.inf.endsWith("er") ? "é" : "u");
  const aux = v.aux ? "suis es est sommes êtes sont" : "ai as a avons avez ont";
  const past = six(aux).map((a, i) => `${a} ${v.aux && i > 2 ? part + "s" : part}`) as Six;
  return { pres, past, impf, fut: add(f, "ai as a ons ez ont"), cond: add(f, "ais ais ait ions iez aient"), subj };
}

const ENGINES: Record<Lang, (v: VerbSpec) => Record<Tense, Six>> = { es, pt, it, fr };

export function conjugate(lang: Lang, spec: VerbSpec): Record<Tense, Six> {
  return ENGINES[lang](spec);
}

export const PRONOUNS: PerLang<Six> = {
  es: ["yo", "tú", "él, ella", "nosotros", "vosotros", "ellos, ustedes"],
  pt: ["eu", "tu", "você, ele, ela", "nós", "vocês", "eles, elas"],
  it: ["io", "tu", "lui, lei", "noi", "voi", "loro"],
  fr: ["je", "tu", "il, elle", "nous", "vous", "ils, elles"],
};

/** "je" + "ai" → "j'ai". */
export function withPronoun(lang: Lang, person: number, form: string): string {
  const pron = PRONOUNS[lang][person]!.split(",")[0]!;
  if (lang === "fr" && person === 0 && /^[aeiouéêèhy]/i.test(form)) return `j'${form}`;
  return `${pron} ${form}`;
}
