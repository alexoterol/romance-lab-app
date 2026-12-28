/** Metas grandes, contadas a partir de lo que ya hay apuntado. No dan puntos ni saltan avisos: están para quien quiera mirarlas. */
import { isSolid } from "./srs";
import { streakOf, type AppState } from "./state";
import { LANGS, type Text, type Unit } from "./types";

export interface Milestone { id: string; title: Text; now: number; goal: number }

export function milestones(s: AppState, units: Unit[], now = new Date()): Milestone[] {
  const best = (list: Unit[]) => Math.max(0, ...LANGS.map((l) => list.filter((u) => s.done[u.id]?.includes(l)).length));
  const a1 = units.filter((u) => u.level === "A1");
  const { longest } = streakOf(s.days, now);
  const words = new Set(Object.values(s.cards).filter((c) => c.kind === "word" && isSolid(c)).map((c) => `${c.ref}:${c.lang}`)).size;
  const clear = Object.values(s.spoken).filter((x) => x[0] === 2).length;
  const m = (id: string, es: string, en: string, have: number, goal: number): Milestone => ({ id, title: { es, en }, now: Math.min(have, goal), goal });
  return [
    m("primera", "Terminar una lección", "Finish a lesson", best(units) || s.half.length, 1),
    m("semana", "Siete días sin romper la racha", "Seven days without breaking your streak", longest, 7),
    m("dos", "Empezar dos lenguas", "Start two languages", LANGS.filter((l) => Object.values(s.done).some((x) => x.includes(l))).length, 2),
    m("a1", "Todo el A1 en una lengua", "All of A1 in one language", best(a1), a1.length),
    m("frases", "Cincuenta frases dichas con claridad", "Fifty sentences said clearly", clear, 50),
    m("cien", "Cien palabras que aguantan tres semanas", "A hundred words that hold for three weeks", words, 100),
    m("prueba", "Aprobar una prueba de nivel", "Pass a level test", Object.values(s.exams).flat().length, 1),
    m("mes", "Treinta días sin romper la racha", "Thirty days without breaking your streak", longest, 30),
    m("todas", "Todas las unidades en una lengua", "Every unit in one language", best(units), units.length),
  ];
}
