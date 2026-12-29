/** Qué avisar y cuándo. Los avisos los pone el propio teléfono: nada sale de él. */
import { State } from "./srs";
import { cutoff, dayKey, studiedOn, type AppState } from "./state";
import type { Text } from "./types";

export interface Notice { at: Date; text: Text }
/** Días que se dejan programados. Si nadie abre la app en una semana, se calla. */
export const AHEAD = 7;

/** Tarjetas que tocarán un día, si no se hace nada hasta entonces. */
export const dueBy = (s: AppState, when: Date): number => {
  const end = cutoff(when);
  return Object.values(s.cards).filter((c) => c.state !== State.New && s.settings?.learning.includes(c.lang) && Date.parse(c.due) <= end).length;
};

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
function textFor(n: number, last: boolean): Text {
  if (last) return { es: "Hace una semana que no pasas. No aviso más; tus tarjetas te esperan cuando quieras.", en: "It's been a week. I'll stop here; your cards will be waiting whenever you like." };
  if (!n) return { es: "Hoy no hay repasos. Media lección son seis minutos.", en: "No reviews today. Half a lesson takes six minutes." };
  // Unos nueve segundos por tarjeta, y nadie se pone para menos de un minuto.
  const m = Math.max(1, Math.round((Math.min(n, 60) * 9) / 60));
  return { es: `${n} ${plural(n, "repaso", "repasos")} para hoy: ${m} ${plural(m, "minuto", "minutos")}.`, en: `${n} ${plural(n, "review", "reviews")} for today: ${m} ${plural(m, "minute", "minutes")}.`,
    pt: `${n} ${plural(n, "revisão", "revisões")} para hoje: ${m} ${plural(m, "minuto", "minutos")}.`, it: `${n} ${plural(n, "ripasso", "ripassi")} per oggi: ${m} ${plural(m, "minuto", "minuti")}.`, fr: `${n} ${plural(n, "révision", "révisions")} pour aujourd'hui : ${m} ${plural(m, "minute", "minutes")}.` };
}

/** Los próximos avisos. El de hoy se salta si ya se ha estudiado o si la hora pasó. */
export function notices(s: AppState, now = new Date()): Notice[] {
  const time = s.settings?.remind;
  if (time === null || time === undefined) return [];
  const studied = studiedOn(s.days, dayKey(now));
  const out: Notice[] = [];
  for (let i = 0; i <= AHEAD; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, Math.floor(time / 60), time % 60);
    if (at <= now || (i === 0 && studied)) continue;
    out.push({ at, text: textFor(dueBy(s, at), i === AHEAD) });
  }
  return out;
}

/** Las novedades del día a día: cuántas volverán mañana. */
export const tomorrow = (s: AppState, now = new Date()): number => {
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  return dueBy(s, next);
};
