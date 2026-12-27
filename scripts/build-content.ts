/**
 * Convierte content/*.psv en src/content/generated.ts.
 * Falla si falta una traducción, se repite un id o un artículo no deja claro el género.
 *   npm run content
 */
import { readFileSync, writeFileSync } from "node:fs";
import { DIALOGUES } from "../src/content/dialogues";
import { UNITS } from "../src/content/units";
import { VERBS } from "../src/content/verbs";
import { conjugate, TENSES } from "../src/core/conjugate";
import { LANGS, type Gender, type Lang, type Level, type Pos, type Sentence, type Word, type WordForm } from "../src/core/types";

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
  if (!m || !g) throw new Error(`Sustantivo sin artículo en ${lang}: ${full}`);
  const gender = mark ?? (g === "?" ? undefined : (g[0] as Gender));
  if (!gender) throw new Error(`Género sin marcar en ${lang}: ${full}`);
  return { full, bare: m[2]!, article: m[1]!, gender, ...(g.length === 2 ? { plural: true } : {}) };
}

const lines = (file: string) => readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const words: Word[] = [];
const ids = new Set<string>();

function push(cols: string[], pos: Pos, theme: string, level: Level, extras: Partial<Word> & { pt2?: string }) {
  const noun = pos === "n";
  const forms = Object.fromEntries(LANGS.map((l, i) => [l, form(l, cols[i] ?? "", noun)])) as Word["forms"];
  const id = forms.es.bare.replace(/ /g, "-");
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
for (const u of UNITS) for (const r of u.rows) sentences.push(r.example);
for (const d of DIALOGUES) for (const l of d.lines) sentences.push(l.s);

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
  if (hit.length) examples[w.id] = hit.slice(0, 4);
}

writeFileSync(
  "src/content/generated.ts",
  `// Generado por scripts/build-content.ts a partir de content/*.psv. No editar a mano.\nimport type { Sentence, Word } from "../core/types";\n\nexport const WORDS: Word[] = ${JSON.stringify(words)};\n\nexport const SENTENCES: Sentence[] = ${JSON.stringify(sentences)};\n\n/** Palabra → frases que la contienen en las cuatro lenguas. */\nexport const EXAMPLES: Record<string, number[]> = ${JSON.stringify(examples)};\n`
);
const none = words.filter((w) => !examples[w.id] && w.theme !== "cultas").map((w) => w.id);
console.log(`${words.length} palabras, ${sentences.length} frases, ${Object.keys(examples).length} palabras con ejemplo`);
console.log(`Sin ejemplo (${none.length}): ${none.join(", ")}`);
