import { getDocumentAsync } from "expo-document-picker";
import type { Picked } from "./files";

export const fileName = (s: string, ext: string) => `${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "romanica"}.${ext}`;

/** En el navegador, una descarga normal. */
export async function saveText(name: string, text: string, mimeType = "text/plain"): Promise<boolean> {
  const doc = (globalThis as { document?: { createElement: (t: string) => { href: string; download: string; click: () => void } } }).document;
  if (!doc) return false;
  const a = doc.createElement("a");
  a.href = `data:${mimeType};charset=utf-8,${encodeURIComponent(text)}`;
  a.download = name;
  a.click();
  return true;
}

export async function pickFile(): Promise<Picked | null> {
  const r = await getDocumentAsync({ type: "*/*", base64: false });
  const a = r.canceled ? undefined : r.assets[0];
  const file = a?.file as { size: number; text(): Promise<string>; slice(a: number, b: number): { arrayBuffer(): Promise<ArrayBuffer> } } | undefined;
  if (!a || !file) return null;
  return {
    name: a.name, size: file.size,
    source: { size: file.size, read: async (at, length) => new Uint8Array(await file.slice(at, at + length).arrayBuffer()) },
    text: () => file.text(),
    close: () => undefined,
  };
}

export async function openText(): Promise<{ name: string; text: string } | null> {
  const r = await getDocumentAsync({ type: "*/*", base64: false });
  const a = r.canceled ? undefined : r.assets[0];
  if (!a) return null;
  if ((a.size ?? 0) > 80e6) throw new Error("grande");
  return { name: a.name, text: a.file ? await a.file.text() : "" };
}
