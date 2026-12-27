import type { Bridge, Lang, PerLang, Word } from "./types";
import { LANGS } from "./types";
import { stripAccents } from "./text";

/** "-dad / -tad" → ["dad", "tad"], de la más larga a la más corta. */
const variants = (seg: string) =>
  seg.split("/").map((x) => x.trim().replace(/^-/, "")).filter(Boolean).sort((a, b) => b.length - a.length);

/** Ajustes de la raíz que valen para casi todos los cognados cultos. */
function reshape(stem: string, from: Lang, to: Lang, ending: string): string {
  let s = stem;
  if (to === "it") {
    s = stripAccents(s);
    if (from !== "it") s = s.replace(/^h/, "").replace(/^es(?=[ptc])/, "s").replace(/ct/g, "tt").replace(/pt/g, "tt").replace(/x(?=[aeiou])/g, "s");
    if (ending === "cion") s = s.replace(/c$/, "").replace(/p$/, "");
    if (ending === "oso") s = s.replace(/ci$/, "zi");
    if (ending === "al") s = s.replace(/cion$/, "zion");
  } else if (to === "pt") {
    if (from !== "pt") s = s.replace(/ct/g, "t").replace(/pt(?=i)/g, "t").replace(/á(?=[nm])/g, "â").replace(/é(?=[nm])/g, "ê").replace(/ó(?=[nm])/g, "ô");
    if (ending === "cion") s = s.replace(/c$/, "");
  } else if (to === "fr") {
    s = stripAccents(s.replace(/ñ/g, "gn"));
    if (ending === "al") s = s.replace(/cion$/, "tion");
    // El adverbio francés sale del femenino: rápida → rapide → rapidement.
    if (ending === "mente") s = s.replace(/a$/, "e").replace(/([^e])$/, "$1e");
  }
  return s;
}

export interface Prediction {
  bridge: Bridge;
  forms: PerLang;
}

/** Aplica el puente de terminación que encaje. Es una apuesta, no una traducción. */
export function predict(input: string, from: Lang, bridges: Bridge[]): Prediction | null {
  const word = input.trim().toLowerCase();
  const hits = bridges
    .filter((b) => b.kind === "ending")
    .flatMap((b) => variants(b.seg[from]).map((v) => ({ b, v })))
    .filter(({ v }) => word.length > v.length + 1 && stripAccents(word).endsWith(stripAccents(v)))
    .sort((a, z) => z.v.length - a.v.length);
  const best = hits[0];
  if (!best) return null;
  const stem = word.slice(0, word.length - best.v.length);
  const forms = Object.fromEntries(
    LANGS.map((l) => {
      if (l === from) return [l, word];
      // -oria → -oire: la i salta de sitio.
      if (l === "fr" && best.b.id === "ia" && stem.endsWith("or")) return [l, reshape(stem.slice(0, -2), from, l, "ia") + "oire"];
      const segs = best.b.seg[l].split("/").map((x) => x.trim().replace(/^-/, ""));
      return [l, reshape(stem, from, l, best.b.id) + segs[0]!];
    })
  ) as PerLang;
  return { bridge: best.b, forms };
}

export interface Reliability {
  hits: number;
  of: number;
}

/** Cuántas palabras del diccionario acierta el puente en cada lengua, sin contar tildes. */
export function reliability(bridge: Bridge, words: Word[], bridges: Bridge[], from: Lang = "es"): PerLang<Reliability> {
  const mine = words.filter((w) => w.ending === bridge.id);
  return Object.fromEntries(
    LANGS.map((l) => {
      let hits = 0;
      for (const w of mine) {
        const p = predict(w.forms[from].bare, from, bridges);
        if (p && stripAccents(p.forms[l]) === stripAccents(w.forms[l].bare)) hits++;
      }
      return [l, { hits, of: mine.length }];
    })
  ) as PerLang<Reliability>;
}
