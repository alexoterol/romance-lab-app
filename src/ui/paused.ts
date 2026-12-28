import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Step } from "../core/exercises";

/** Una lección a medias. Se guarda aparte del progreso: si se pierde, solo se repiten seis minutos. */
export interface Paused {
  key: string;
  day: string;
  steps: Step[];
  i: number;
  score: { right: number; total: number };
  misses: { step: Step; answer: string }[];
  repeated: string[];
}

const KEY = "romanica/paused";
let last: Paused | null = null;

/** Se lee al arrancar, para tenerla lista cuando se abra la lección. */
export const loadPaused = async (day: string): Promise<void> => {
  try {
    const x = JSON.parse((await AsyncStorage.getItem(KEY)) ?? "null") as Paused | null;
    last = x && x.day === day && Array.isArray(x.steps) && Array.isArray(x.repeated) ? x : null;
  } catch {
    last = null;
  }
};
export const pausedAt = (key: string, day: string): Paused | null => (last?.key === key && last.day === day ? last : null);
export function pause(x: Paused) {
  last = x;
  AsyncStorage.setItem(KEY, JSON.stringify(x)).catch(() => undefined);
}
export function unpause(key: string) {
  if (last?.key !== key) return;
  last = null;
  AsyncStorage.removeItem(KEY).catch(() => undefined);
}
/** Al empezar de cero o abrir una copia, no queda nada a medias. */
export function forgetPaused() {
  if (last) unpause(last.key);
}
