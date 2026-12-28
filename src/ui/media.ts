/**
 * Los audios y las imágenes de los mazos de Anki, un directorio por mazo.
 *
 * Van fuera de la base de datos y de la copia de seguridad de Android, que
 * admite 25 MB en total: con los audios dentro se perdería también el progreso.
 * El complemento plugins/datos.js excluye esta carpeta.
 */
import { Directory, File, Paths } from "expo-file-system";
import { TAKE } from "../core/files";

const root = () => new Directory(Paths.document, "anki");
const folder = (deck: string) => new Directory(root(), deck);

export async function putMedia(deck: string, name: string, bytes: Uint8Array): Promise<void> {
  const dir = folder(deck);
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const file = new File(dir, name);
  file.create({ overwrite: true });
  await file.write(bytes);
}

/** null si el archivo no está: por ejemplo, tras recuperar una copia en otro teléfono. */
export async function mediaUrl(deck: string, name: string): Promise<string | null> {
  const file = new File(folder(deck), name);
  return file.exists ? file.uri : null;
}

export async function dropMedia(deck?: string): Promise<void> {
  const dir = deck ? folder(deck) : root();
  if (dir.exists) dir.delete();
}

/** Al abrir la app: tomas que quedaron de un cierre a media frase. Se vacían las carpetas de la grabadora, en iOS y en Android. */
export function sweepTakes() {
  try {
    for (const name of ["ExpoAudio", "Audio"]) {
      const dir = new Directory(Paths.cache, name);
      if (dir.exists) for (const x of dir.list()) if (x instanceof File) x.delete();
    }
    const last = new File(Paths.cache, TAKE);
    if (last.exists) last.delete();
  } catch { /* El sistema vacía la caché cuando le parece. */ }
}
/** Borra lo que uno se grabó para oírse. */
export function dropTake(uri: string) {
  try { new File(uri).delete(); } catch { /* Ya no estaba. */ }
}
