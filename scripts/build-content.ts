/**
 * Convierte content/*.psv en src/content/generated.ts.
 * Falla si falta una traducción, se repite un id o un artículo no deja claro el género.
 *   npm run content
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { findPuzzles } from "../src/core/decipher";
import { hash } from "../src/core/text";
import { DIALOGUES } from "../src/content/dialogues";
import { UNITS } from "../src/content/units";
import { VERBS } from "../src/content/verbs";
import { conjugate, TENSES } from "../src/core/conjugate";
import { LANGS, type Dialogue, type Gender, type Idiom, type Lang, type Level, type OwnWord, type Pos, type Reading, type Sentence, type Text, type Word, type WordForm } from "../src/core/types";

const ARTICLES: Record<Lang, Record<string, Gender | "?" | "mp" | "fp">> = {
  es: { el: "m", la: "f", los: "mp", las: "fp" },
  pt: { o: "m", a: "f", os: "mp", as: "fp" },
  it: { il: "m", lo: "m", la: "f", "l'": "?", i: "mp", gli: "mp", le: "fp" },
  fr: { le: "m", la: "f", "l'": "?", les: "mp" },
};

function form(lang: Lang, raw: string, noun: boolean): WordForm {
  const [full, mark] = raw.trim().split(":") as [string, Gender | undefined];
  if (!full) throw new Error(`Falta ${lang}`);
  if (!noun) return { full, bare: full };
  const m = /^(l'|\S+)\s*(.+)$/.exec(full);
  const art = m?.[1]?.toLowerCase();
  const g = art ? ARTICLES[lang][art] : undefined;
  // Navidad, Dios o mediodía van sin artículo en alguna lengua: ahí el género se marca siempre.
  if (mark && !g) return { full, bare: full, gender: mark };
  if (!m || !g) throw new Error(`Sustantivo sin artículo en ${lang}: ${full}`);
  const gender = mark ?? (g === "?" ? undefined : (g[0] as Gender));
  if (!gender) throw new Error(`Género sin marcar en ${lang}: ${full}`);
  return { full, bare: m[2]!, article: m[1]!, gender, ...(g.length === 2 ? { plural: true } : {}) };
}

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lines = (file: string) => readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const words: Word[] = [];
const ids = new Set<string>();

function push(cols: string[], pos: Pos, theme: string, level: Level, extras: Partial<Word> & { pt2?: string }, own?: string) {
  const noun = pos === "n";
  const forms = Object.fromEntries(LANGS.map((l, i) => [l, form(l, cols[i] ?? "", noun)])) as Word["forms"];
  const id = own ?? forms.es.bare.replace(/ /g, "-").toLowerCase();
  if (ids.has(id)) throw new Error(`Id repetido: ${id}`);
  ids.add(id);
  const { pt2, ...rest } = extras;
  words.push({ id, forms, en: cols[4]!.trim(), pos, theme, level, ...rest, ...(pt2 ? { ptPT: form("pt", pt2, noun) } : {}) });
}

for (const line of lines("content/lexicon.psv")) {
  const c = line.split("|").map((x) => x.trim());
  const ex = Object.fromEntries((c[8] ?? "").split(";").filter(Boolean).map((kv) => kv.split("=") as [string, string]));
  push(c, c[5] as Pos, c[6]!, c[7] as Level, {
    ...(ex.la ? { latin: ex.la } : {}),
    ...(ex.la && ex.nc ? { otherOrigin: ex.nc.split(",") as Lang[] } : {}),
    ...(ex.ptpt ? { pt2: ex.ptpt } : {}),
  });
}
// Los mazos: cada encabezado [mazo | clase | nivel] vale para las líneas que siguen.
for (const file of readdirSync("content/vocab").filter((f) => f.endsWith(".psv")).sort()) {
  let head: [string, Pos, Level] | null = null;
  for (const line of lines(`content/vocab/${file}`)) {
    const h = /^\[(\w+) \| (\w+) \| (\w+)\]$/.exec(line);
    if (h) { head = [h[1]!, h[2] as Pos, h[3] as Level]; continue; }
    const c = line.split("|").map((x) => x.trim());
    if (!head || c.length < 5 || c.slice(0, 5).some((x) => !x)) throw new Error(`Línea incompleta en ${file}: ${line}`);
    const ex = Object.fromEntries(c.slice(5).map((kv) => { const i = kv.indexOf("="); return [kv.slice(0, i), kv.slice(i + 1)]; }));
    push(c, head[1], head[0], head[2], ex.ptpt ? { pt2: ex.ptpt } : {}, ex.id);
  }
}
let ending = "";
for (const line of lines("content/derived.psv")) {
  const head = /^\[(\w+)\]$/.exec(line);
  if (head) { ending = head[1]!; continue; }
  const c = line.split("|").map((x) => x.trim());
  const pos: Pos = /^(el|la) /.test(c[0]!) ? "n" : ending === "mente" ? "adv" : "adj";
  push(c, pos, "cultas", "A2", { ending });
}

// ── Frases: el corpus propio más los ejemplos de las unidades y los diálogos ──
const sentences: Sentence[] = lines("content/corpus.psv").map((l) => {
  const c = l.split("|").map((x) => x.trim());
  if (c.length !== 5 || c.some((x) => !x)) throw new Error(`Frase incompleta: ${l}`);
  return { es: c[0]!, pt: c[1]!, it: c[2]!, fr: c[3]!, en: c[4]! };
});
// Las de ejemplos/ dicen en la última columna qué palabras ilustran.
const tagged = new Map<string, number[]>();
for (const file of readdirSync("content/ejemplos").filter((f) => f.endsWith(".psv")).sort()) {
  for (const l of lines(`content/ejemplos/${file}`)) {
    const c = l.split("|").map((x) => x.trim());
    if (c.length !== 6 || c.some((x) => !x)) throw new Error(`Ejemplo incompleto: ${l}`);
    for (const id of c[5]!.split(",").map((x) => x.trim())) {
      if (!ids.has(id)) throw new Error(`Ejemplo de una palabra que no existe: «${id}» en ${c[0]}`);
      tagged.set(id, [...(tagged.get(id) ?? []), sentences.length]);
    }
    sentences.push({ es: c[0]!, pt: c[1]!, it: c[2]!, fr: c[3]!, en: c[4]! });
  }
}
const five = (l: string, where: string): Sentence => {
  const c = l.split("|").map((x) => x.trim());
  if (c.length !== 5 || c.some((x) => !x)) throw new Error(`Faltan lenguas en ${where}: ${l}`);
  return { es: c[0]!, pt: c[1]!, it: c[2]!, fr: c[3]!, en: c[4]! };
};
const pair = (l: string, by: string, where: string): Text => {
  const c = l.split(by).map((x) => x.trim());
  if (c.length !== 2 || c.some((x) => !x)) throw new Error(`Falta un idioma en ${where}: ${l}`);
  return { es: c[0]!, en: c[1]! };
};
/*
 * Lecturas. «=== id | nivel» abre una; «¶», un párrafo. Las líneas sueltas son
 * frases en las cinco columnas de siempre. T: título, L: entradilla, ?: pregunta
 * con la opción buena marcada con «*», N: nota, W: tarea, M: modelo, K: palabra.
 */
type Text4 = Reading & { lines: { who: "A" | "B"; s: Sentence }[] };
function readTexts(file: string): Text4[] {
  const out: Text4[] = [];
  let r: Text4 | undefined;
  for (const l of lines(file)) {
    const h = /^=== (\w+) \| (\w\d)$/.exec(l);
    if (h) {
      r = { id: h[1]!, level: h[2] as Level, title: { es: "", en: "" }, lead: { es: "", en: "" }, paras: [[]], questions: [], notes: [], task: { es: "", en: "" }, model: [], keys: [], lines: [] };
      out.push(r);
      continue;
    }
    if (!r) throw new Error(`Línea suelta en ${file}: ${l}`);
    if (l === "¶") { r.paras.push([]); continue; }
    const m = /^([TL?NWMKAB]): (.+)$/.exec(l);
    const at = `${file}, ${r.id}`;
    if (!m) { r.paras[r.paras.length - 1]!.push(five(l, at)); continue; }
    const body = m[2]!;
    switch (m[1]) {
      case "T": r.title = pair(body, "|", at); break;
      case "L": r.lead = pair(body, "|", at); break;
      case "N": r.notes.push(pair(body, "||", at)); break;
      case "W": r.task = pair(body, "||", at); break;
      case "M": r.model.push(five(body, at)); break;
      case "K": r.keys.push(five(body, at)); break;
      case "A": case "B": r.lines.push({ who: m[1], s: five(body, at) }); break;
      case "?": {
        const [es, en, ...opts] = body.split("|").map((x) => x.trim());
        const answer = opts.findIndex((o) => o.startsWith("*"));
        if (!es || !en || opts.length !== 3 || answer < 0) throw new Error(`Pregunta mal escrita en ${at}: ${l}`);
        r.questions.push({ q: { es, en }, options: opts.map((o) => pair(o.replace(/^\*/, ""), " = ", at)), answer });
      }
    }
  }
  return out;
}
const readings: Reading[] = readdirSync("content/lecturas").filter((f) => f.endsWith(".txt")).sort().flatMap((f) => readTexts(`content/lecturas/${f}`)).map(({ lines: _, ...r }) => r);
const dialogues: Dialogue[] = readTexts("content/dialogos.txt").map((d) => ({ id: d.id, level: d.level, title: d.title, place: d.lead, lines: d.lines, questions: d.questions, notes: d.notes }));
// Expresiones: es | pt | it | fr | en | significado || meaning | comentario || comment.  Encabezado: [grupo | nivel]
const idioms: Idiom[] = [];
{
  let head: [string, Level] | null = null;
  for (const l of lines("content/expresiones.psv")) {
    const h = /^\[(\w+) \| (\w+)\]$/.exec(l);
    if (h) { head = [h[1]!, h[2] as Level]; continue; }
    const c = l.split(/(?<!\|)\|(?!\|)/).map((x) => x.trim());
    if (!head || c.length !== 7) throw new Error(`Expresión incompleta: ${l}`);
    const id = slug(c[0]!);
    if (idioms.some((x) => x.id === id)) throw new Error(`Expresión repetida: ${c[0]}`);
    idioms.push({ id, group: head[0], level: head[1], ...five(c.slice(0, 5).join("|"), "expresiones"), means: pair(c[5]!, "||", id), note: pair(c[6]!, "||", id) });
  }
}
const phrases: { id: string; deck: string; level: Level; s: number }[] = [];
{
  let head: [string, Level] | null = null;
  const seen = new Set<string>();
  for (const l of lines("content/frases.psv")) {
    const h = /^\[(\w+) \| (\w+)\]$/.exec(l);
    if (h) { head = [h[1]!, h[2] as Level]; continue; }
    const c = l.split("|").map((x) => x.trim());
    if (!head || c.length !== 5 || c.some((x) => !x)) throw new Error(`Frase incompleta: ${l}`);
    const id = slug(c[0]!);
    if (seen.has(id)) throw new Error(`Frase repetida: ${c[0]}`);
    seen.add(id);
    phrases.push({ id, deck: head[0], level: head[1], s: sentences.length });
    sentences.push({ es: c[0]!, pt: c[1]!, it: c[2]!, fr: c[3]!, en: c[4]! });
  }
}
// Muy frecuentes en una lengua, sin equivalente directo en las otras tres.
const own: OwnWord[] = [];
{
  let lang: Lang | null = null;
  const seen = new Set<string>();
  for (const l of lines("content/propias.psv")) {
    const h = /^\[(es|pt|it|fr)\]$/.exec(l);
    if (h) { lang = h[1] as Lang; continue; }
    const c = l.split("|").map((x) => x.trim());
    if (!lang || c.length !== 7 || c.some((x) => !x)) throw new Error(`Palabra propia incompleta: ${l}`);
    const [w, gender] = c[0]!.split(":") as [string, Gender | undefined];
    const id = slug(w);
    if (seen.has(lang + id)) throw new Error(`Palabra propia repetida: ${lang} ${w}`);
    seen.add(lang + id);
    own.push({ id, lang, level: c[6] as Level, w, ...(gender ? { gender } : {}), gloss: { es: c[1]!, en: c[2]! }, example: { w: c[3]!, es: c[4]!, en: c[5]! } });
  }
}
for (const u of UNITS) for (const r of u.rows) sentences.push(r.example, ...r.examples);
for (const d of [...DIALOGUES, ...dialogues]) for (const l of d.lines) sentences.push(l.s);

const tokens = (s: string) => s.toLowerCase().replace(/[’']/g, "' ").split(/[^\p{L}'-]+/u).filter(Boolean);
const tok = sentences.map((s) => Object.fromEntries(LANGS.map((l) => [l, tokens(s[l])])) as Record<Lang, string[]>);
const verbForms = new Map(VERBS.map((v) => [v.id, Object.fromEntries(LANGS.map((l) => {
  const t = conjugate(l, v[l]);
  return [l, new Set(TENSES.flatMap((k) => t[k]).flatMap((f) => f.split(" ")).filter((f) => f.length > 1).concat(v[l].inf))];
})) as Record<Lang, Set<string>>]));

function matches(w: Word, lang: Lang, t: string[]): boolean {
  const vf = verbForms.get(w.id);
  if (vf) return t.some((x) => vf[lang].has(x));
  const head = w.forms[lang].bare.toLowerCase().split(" ")[0]!.replace(/^.*'/, "");
  if (head.length <= 3) return t.includes(head) || t.includes(head + "s");
  const stem = head.replace(/(ão|[aeoéêè]|l|s)$/, "");
  return t.some((x) => x.startsWith(stem) && x.length <= head.length + 2);
}
const examples: Record<string, number[]> = {};
for (const w of words) {
  const hit = tok.map((t, i) => [i, LANGS.filter((l) => matches(w, l, t[l])).length] as const).filter(([, n]) => n === 4).map(([i]) => i);
  // Primero las escritas para esa palabra; las demás, por coincidencia.
  const all = [...new Set([...(tagged.get(w.id) ?? []), ...hit])];
  if (all.length) examples[w.id] = all.slice(0, 4);
}

// Como texto: un literal tan grande agota al comprobador de tipos, y JSON.parse arranca antes.
const data = (x: unknown) => JSON.stringify(JSON.stringify(x));
const puzzles = findPuzzles(sentences, words);
writeFileSync(
  "src/content/generated.ts",
  `// Generado por scripts/build-content.ts a partir de content/*.psv. No editar a mano.\nimport type { Level, OwnWord, Sentence, Word } from "../core/types";\n\nexport const WORDS = JSON.parse(${data(words)}) as Word[];\n\nexport const SENTENCES = JSON.parse(${data(sentences)}) as Sentence[];\n\n/** Frases de los mazos por situación; \`s\` es su sitio en SENTENCES. */\nexport const PHRASES = JSON.parse(${data(phrases)}) as { id: string; deck: string; level: Level; s: number }[];\n\n/** Muy frecuentes en una sola lengua. */\nexport const OWN = JSON.parse(${data(own)}) as OwnWord[];\n\n/** Palabra → frases que la contienen en las cuatro lenguas. */\nexport const EXAMPLES = JSON.parse(${data(examples)}) as Record<string, number[]>;\n\n/** Frases de «Descifra» y las palabras que se preguntan. */\nexport const PUZZLES = JSON.parse(${data(puzzles)}) as { s: number; words: string[] }[];\n`
);
writeFileSync(
  "src/content/readings.ts",
  `// Generado por scripts/build-content.ts a partir de content/lecturas y content/expresiones.psv. No editar a mano.\nimport type { Dialogue, Idiom, Reading } from "../core/types";\n\nexport const READINGS = JSON.parse(${data(readings)}) as Reading[];\n\nexport const IDIOMS = JSON.parse(${data(idioms)}) as Idiom[];\n\nexport const MORE_DIALOGUES = JSON.parse(${data(dialogues)}) as Dialogue[];\n`
);

/** es¦pt¦it¦fr, sin recortar espacios: algunos textos empiezan o acaban en uno. */
const translations: Record<string, [string, string, string]> = {};
for (const file of readdirSync("content/traducciones").sort())
  for (const l of readFileSync(`content/traducciones/${file}`, "utf8").split("\n")) {
    if (!l || l.startsWith("#")) continue;
    const [es, ...rest] = l.split("¦");
    if (rest.length !== 3 || rest.some((x) => !x.trim())) throw new Error(`Traducción incompleta en ${file}: ${es}`);
    const was = translations[hash(es!)];
    if (was && was.join() !== rest.join()) throw new Error(`Dos traducciones distintas en ${file}: ${es}`);
    translations[hash(es!)] = rest as [string, string, string];
  }
writeFileSync(
  "src/content/translations.ts",
  `// Generado por scripts/build-content.ts a partir de content/traducciones. No editar a mano.\n\n/** Resumen del texto en español → portugués, italiano y francés. */\nexport const TRANSLATIONS = JSON.parse(${data(translations)}) as Record<string, [string, string, string]>;\n`
);
const none = words.filter((w) => !examples[w.id] && w.theme !== "cultas").map((w) => w.id);
console.log(`${words.length} palabras, ${sentences.length} frases, ${Object.keys(examples).length} palabras con ejemplo, ${phrases.length} frases de mazo, ${own.length} palabras propias, ${readings.length} lecturas, ${idioms.length} expresiones, ${DIALOGUES.length + dialogues.length} diálogos, ${puzzles.length} descifras`);
console.log(`Sin ejemplo (${none.length}): ${none.join(", ")}`);
