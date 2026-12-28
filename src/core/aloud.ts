/**
 * Decir en voz alta frases que ya se han estudiado: cuáles tocan y cuándo vuelven.
 *
 * Lleva su propio calendario, aparte de FSRS. Leer una frase de la pantalla no
 * demuestra que se recuerde, y una frase que se sabe de sobra puede costar decirla.
 */
import type { Clarity } from "./spoken";
import type { Lang } from "./types";

/** Cómo quedó, veces seguidas clara a la primera, día en que vuelve y palabras que no se entendieron. */
export type Spoken = [clarity: Clarity, run: number, due: number, missed: number[]];

/** Frases por sesión. Hablar cansa antes que tocar botones. */
export const BATCH = 6;
/**
 * Días hasta que vuelve una frase que salió clara a la primera. Es una escalera
 * fija, no una curva ajustada: no hay ninguna publicada para esto.
 */
export const LADDER = [1, 3, 7, 16, 35, 70];

const dayOf = (d: Date) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 864e5);

export function nextSpoken(was: Spoken | undefined, x: { clarity: Clarity; tries: number; missed: number[] }, now: Date): Spoken {
  // A la tercera es un avance, pero no una racha.
  const run = x.clarity < 2 ? 0 : x.tries === 1 ? (was?.[1] ?? 0) + 1 : 1;
  const wait = run ? LADDER[Math.min(run, LADDER.length) - 1]! : 0;
  return [x.clarity, run, dayOf(now) + wait, x.clarity === 2 ? [] : x.missed];
}

/** Una frase que se puede decir, y de dónde se conoce. */
export interface Line {
  /** Con la lengua al final: «genero.1/0:pt». */
  id: string;
  lang: Lang;
  text: string;
  gloss: string;
  from: "lesson" | "phrase" | "word";
}

/**
 * Lo que toca decir: primero lo que no se entendió la última vez, luego lo que
 * nunca se ha dicho y al final lo que vuelve. Lo fallado ocupa como mucho la mitad,
 * para que un mal día no tape todo lo nuevo. `lines` llega con lo reciente delante.
 */
export function queueOf(lines: readonly Line[], spoken: Record<string, Spoken>, now = new Date(), limit = BATCH, all = false): Line[] {
  const today = dayOf(now);
  const due = lines.filter((x) => all || (spoken[x.id]?.[2] ?? 0) <= today);
  const old = (a: Line, b: Line) => spoken[a.id]![2] - spoken[b.id]![2];
  const again = due.filter((x) => spoken[x.id] && spoken[x.id]![0] < 2).sort(old);
  const fresh = due.filter((x) => !spoken[x.id]);
  const back = due.filter((x) => spoken[x.id]?.[0] === 2).sort(old);
  const rest = [...fresh, ...back];
  return [...again.slice(0, Math.max(Math.ceil(limit / 2), limit - rest.length)), ...rest].slice(0, limit);
}

export interface AloudCount { total: number; clear: number; due: number }
export const countLines = (lines: readonly Line[], spoken: Record<string, Spoken>, now = new Date()): AloudCount => ({
  total: lines.length,
  clear: lines.filter((x) => spoken[x.id]?.[0] === 2).length,
  due: lines.filter((x) => (spoken[x.id]?.[2] ?? 0) <= dayOf(now)).length,
});

/** Reparte por turnos: una de cada lista, para que no salgan seguidas todas las de una lección. */
export function takeTurns<T>(lists: readonly (readonly T[])[]): T[] {
  const out: T[] = [];
  for (let i = 0; lists.some((x) => x.length > i); i++) for (const x of lists) if (x.length > i) out.push(x[i]!);
  return out;
}
