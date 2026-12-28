/** En el navegador, los audios y las imágenes van a IndexedDB. */
interface Request<T> { result: T; error: unknown; onsuccess: () => void; onerror: () => void; onupgradeneeded?: () => void }
interface Store { put(v: unknown, k: string): Request<unknown>; get(k: string): Request<unknown>; delete(k: unknown): Request<unknown>; clear(): Request<unknown> }
interface Base { createObjectStore(n: string): void; transaction(n: string, m: string): { objectStore(n: string): Store } }
const web = globalThis as unknown as { indexedDB?: { open(n: string, v: number): Request<Base> }; IDBKeyRange?: { bound(a: string, b: string): unknown }; URL: { createObjectURL(b: unknown): string }; Blob: new (p: unknown[], o?: { type: string }) => unknown };

const wait = <T,>(r: Request<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let base: Promise<Base> | null = null;
function store(mode: "readonly" | "readwrite"): Promise<Store> {
  if (!web.indexedDB) return Promise.reject(new Error("indexedDB"));
  if (!base) {
    const r = web.indexedDB.open("romanica-anki", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("media");
    base = wait(r);
  }
  return base.then((b) => b.transaction("media", mode).objectStore("media"));
}

const urls = new Map<string, string>();
const TYPE: Record<string, string> = { mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" };

export async function putMedia(deck: string, name: string, bytes: Uint8Array): Promise<void> {
  urls.delete(`${deck}/${name}`);
  await wait((await store("readwrite")).put(new web.Blob([bytes], { type: TYPE[name.split(".").pop()!] ?? "" }), `${deck}/${name}`));
}

export async function mediaUrl(deck: string, name: string): Promise<string | null> {
  const key = `${deck}/${name}`;
  const known = urls.get(key);
  if (known) return known;
  try {
    const blob = await wait((await store("readonly")).get(key));
    if (!blob) return null;
    const url = web.URL.createObjectURL(blob);
    urls.set(key, url);
    return url;
  } catch {
    return null;
  }
}

export async function dropMedia(deck?: string): Promise<void> {
  const s = await store("readwrite");
  await wait(deck ? s.delete(web.IDBKeyRange!.bound(`${deck}/`, `${deck}/\uffff`)) : s.clear());
}

/** En el navegador las tomas viven en la memoria de la página. */
export const sweepTakes = () => undefined;
/** Borra lo que uno se grabó para oírse. */
export const dropTake = (uri: string) => URL.revokeObjectURL(uri);
