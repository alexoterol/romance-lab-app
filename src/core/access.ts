/**
 * Qué está abierto desde el principio y qué se elige. Todo lo que decide está aquí.
 *
 * Abierto y sin anuncios va el nivel A1 entero, en las cuatro lenguas, y lo que
 * hace distinta a la app: los puentes, «Descifra», la pronunciación, el
 * diccionario. Para seguir hasta B2 se elige: un solo pago, o gratis con
 * anuncios. Nunca se cierra lo que ya es de quien estudia: sus repasos, sus
 * mazos y su copia de seguridad.
 */
import type { AppState } from "./state";
import type { Lang, Level, Unit } from "./types";

const FREE: Level = "A1";
export const freeLevel = (l: Level) => l === FREE;

/** Las del A1, y una de muestra: aquella en la que la prueba de nivel sitúa a cada cual. */
export const freeUnit = (u: Pick<Unit, "id" | "level">, lang: Lang, s: Pick<AppState, "sample">) => freeLevel(u.level) || s.sample[lang] === u.id;

/** Verbos que se pueden abrir sin comprar: los primeros de la lista, que son los más usados. */
export const FREE_VERBS = 12;
/** Grupo de expresiones abierto. */
export const FREE_IDIOMS = "animales";

/** Descanso mínimo entre dos anuncios. */
const AD_GAP = 3 * 60_000;
export const adDue = (last: number, now: number): boolean => now - last >= AD_GAP;
