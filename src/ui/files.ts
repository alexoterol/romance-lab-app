import { getDocumentAsync } from "expo-document-picker";
import { File, FileMode, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import type { Source } from "../core/zip";

/** Nombre que aceptan Android y Windows. */
export const fileName = (s: string, ext: string) => `${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "romanica"}.${ext}`;

/** Ofrece el archivo a otra app: Archivos, Drive, AnkiDroid o el correo. */
export async function saveText(name: string, text: string, mimeType = "text/plain"): Promise<boolean> {
  if (!(await isAvailableAsync())) return false;
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(text);
  await shareAsync(file.uri, { mimeType });
  return true;
}

export interface Picked {
  name: string;
  size: number;
  /** Para leerlo por partes, sin cargarlo entero. */
  source: Source;
  text: () => Promise<string>;
  /** Suelta el archivo y borra la copia temporal que hace el selector. */
  close: () => void;
}

export async function pickFile(): Promise<Picked | null> {
  const r = await getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
  const a = r.canceled ? undefined : r.assets[0];
  if (!a) return null;
  const file = new File(a.uri);
  const handle = file.open(FileMode.ReadOnly);
  const size = handle.size ?? file.size;
  return {
    name: a.name, size,
    source: {
      size,
      read: async (at, length) => {
        handle.offset = at;
        // Una lectura puede devolver menos de lo pedido.
        const out = new Uint8Array(Math.min(length, Math.max(0, size - at)));
        for (let done = 0; done < out.length; ) {
          const part = handle.readBytesSync(out.length - done);
          if (!part.length) return out.subarray(0, done);
          out.set(part, done);
          done += part.length;
        }
        return out;
      },
    },
    text: () => file.text(),
    close: () => { try { handle.close(); if (file.uri.startsWith(Paths.cache.uri)) file.delete(); } catch { /* Ya no estaba. */ } },
  };
}

/** Devuelve null si se cierra sin elegir. */
export async function openText(): Promise<{ name: string; text: string } | null> {
  const r = await getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
  const a = r.canceled ? undefined : r.assets[0];
  if (!a) return null;
  // Una copia con decenas de miles de tarjetas pasa de los 8 MB. Algo mayor que esto es otra cosa, y leerlo colgaría la app.
  if ((a.size ?? 0) > 80e6) throw new Error("grande");
  return { name: a.name, text: await new File(a.uri).text() };
}
