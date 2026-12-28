/**
 * Copias automáticas del progreso: una por cada día que se abre la app, y se
 * guardan las tres últimas. Van en archivos aparte de la base de datos, por si
 * es ella la que se estropea. No salen del teléfono: para cambiar de aparato
 * están la copia de Android y la que se guarda a mano en Ajustes.
 */
import { Directory, File, Paths } from "expo-file-system";
import { dayKey, parseBackup, type AppState } from "../core/state";
import { backup } from "../core/storage";

const KEEP = 3;
const root = () => new Directory(Paths.document, "copias");
const fileOf = (day: string) => new File(root(), `${day}.json`);
const size = (s: AppState) => Object.keys(s.cards).length;

/** Los días de los que hay copia, el más reciente primero. */
export async function copyDays(): Promise<string[]> {
  const dir = root();
  if (!dir.exists) return [];
  return dir.list().map((x) => /^(\d{4}-\d\d-\d\d)\.json$/.exec(x.name)?.[1] ?? "").filter(Boolean).sort().reverse();
}

export async function readCopy(day: string): Promise<AppState | null> {
  const file = fileOf(day);
  return file.exists ? parseBackup(await file.text()) : null;
}

/** `now`: también si ya hay una de hoy. Se usa antes de borrar o sustituir el progreso. */
export async function keepCopy(s: AppState, now = false): Promise<void> {
  if (!size(s)) return;
  const day = dayKey();
  if (fileOf(day).exists) {
    if (!now) return;
    // Borrar dos veces el mismo día no debe tapar la copia buena.
    const was = await readCopy(day);
    if (was && size(was) > size(s)) return;
  }
  root().create({ intermediates: true, idempotent: true });
  // Primero entera en otro archivo: si la app se cierra a la mitad, la anterior sigue ahí.
  const draft = new File(root(), "nueva.tmp");
  draft.create({ overwrite: true });
  await draft.write(backup(s));
  await draft.move(fileOf(day), { overwrite: true });
  for (const old of (await copyDays()).slice(KEEP)) fileOf(old).delete();
}
