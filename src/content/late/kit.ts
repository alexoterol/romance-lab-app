import type { Lang, Level, PerLang, Rich, Riddle, Sentence, TableRow, Text } from "../../core/types";

export { r, riddle, s, t } from "../depth/kit";
export const p = (es: string, pt: string, it: string, fr: string): PerLang => ({ es, pt, it, fr });

/** Un patrón entero en un solo sitio: lo breve, la explicación a fondo y los trucos por lengua. */
export interface LateRow {
  title: Text;
  forms: PerLang;
  text: Text;
  example: Sentence;
  watch?: Text;
  more: Rich[];
  table: TableRow[];
  examples: Sentence[];
  memo: Rich;
  tips?: Partial<PerLang<Rich>>;
}

/** Las unidades de B1 tardío y B2 se escriben de una pieza. */
export interface LateUnit {
  id: string;
  level: Level;
  title: Text;
  intro: Text;
  words: string;
  rows: LateRow[];
  /** lengua, frase con hueco, opciones (la primera es la correcta), significado, explicación */
  drills: [Lang, string, string, Text, Text][];
  riddles: Riddle[];
  recap: Rich[];
  mission: Rich;
}
