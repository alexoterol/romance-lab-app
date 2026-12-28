import type { Lang, PerLang, Rich, Riddle, Sentence, TableRow, Text } from "../../core/types";

export const t = (es: string, en: string): Rich => ({ es, en });
export const s = (es: string, pt: string, it: string, fr: string, en: string): Sentence => ({ es, pt, it, fr, en });
export const r = (label: Text | string, es: string, pt: string, it: string, fr: string): TableRow => ({
  label: typeof label === "string" ? { es: label, en: label } : label,
  forms: { es, pt, it, fr } as PerLang,
});

/** Opciones separadas por "|", la primera es la correcta. "viernes=Friday" cuando cambian con la interfaz. */
export const riddle = (lang: Lang, q: Rich, options: string, why: Rich): Riddle => ({
  lang,
  q,
  options: options.split("|").map((o) => {
    const [es, en] = o.split("=") as [string, string | undefined];
    return { es, en: en ?? es };
  }),
  answer: 0,
  why,
});

export interface RowDepth {
  more: Rich[];
  table: TableRow[];
  examples: Sentence[];
  memo: Rich;
}
export interface UnitDepth {
  riddles: Riddle[];
  rows: RowDepth[];
  recap: Rich[];
  mission: Rich;
}
