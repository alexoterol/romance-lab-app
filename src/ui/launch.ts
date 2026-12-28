import AsyncStorage from "@react-native-async-storage/async-storage";

/** Cuántas veces se ha abierto la app. Se guarda aparte del progreso: si se pierde, no pasa nada. */
const KEY = "romanica/turno";
let turn = 0;
let seen = "";
const keep = () => void AsyncStorage.setItem(KEY, String(turn)).catch(() => undefined);

/** Al arrancar. La primera vez empieza en cualquier sitio, para que no todo el mundo vea lo mismo. */
export async function loadTurn(day: string): Promise<void> {
  const was = Number(await AsyncStorage.getItem(KEY).catch(() => null) ?? NaN);
  turn = Number.isSafeInteger(was) && was >= 0 ? was + 1 : Math.floor(Math.random() * 1000);
  seen = day;
  keep();
}
/** El turno de ahora. Cambia al abrir la app y, si se queda abierta, también al cambiar de día. */
export function turnOn(day: string): number {
  if (seen && seen !== day) { seen = day; turn++; keep(); }
  return turn;
}
