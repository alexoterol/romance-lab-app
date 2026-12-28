/**
 * Lee un zip por partes: el índice y solo las piezas que se piden. Un mazo con
 * audios puede pesar cientos de megas, y cargarlo entero cerraría la app.
 */
import { inflateSync } from "fflate";

export interface Source {
  size: number;
  read(at: number, length: number): Promise<Uint8Array>;
}

export interface Entry { name: string; method: number; packed: number; size: number; at: number }

const u16 = (b: Uint8Array, i: number) => b[i]! | (b[i + 1]! << 8);
const u32 = (b: Uint8Array, i: number) => (u16(b, i) | (u16(b, i + 2) << 16)) >>> 0;
const u64 = (b: Uint8Array, i: number) => u32(b, i) + u32(b, i + 4) * 2 ** 32;
const MAX = 0xffffffff;

/** Lanza "zip" si el archivo no lo es o está cortado. */
export async function listZip(src: Source): Promise<Map<string, Entry>> {
  const tailAt = Math.max(0, src.size - 65_557);
  const tail = await src.read(tailAt, src.size - tailAt);
  let e = tail.length - 22;
  while (e >= 0 && u32(tail, e) !== 0x06054b50) e--;
  if (e < 0) throw new Error("zip");
  let size = u32(tail, e + 12);
  let at = u32(tail, e + 16);
  // Zip64: con más de 65.535 archivos o de 4 GB, las cifras buenas están en otra ficha.
  if ((u16(tail, e + 10) === 0xffff || size === MAX || at === MAX) && e >= 20 && u32(tail, e - 20) === 0x07064b50) {
    const big = await src.read(u64(tail, e - 12), 56);
    if (big.length < 56 || u32(big, 0) !== 0x06064b50) throw new Error("zip");
    size = u64(big, 40);
    at = u64(big, 48);
  }
  const dir = await src.read(at, size);
  if (dir.length < size) throw new Error("zip");
  const text = new TextDecoder();
  const out = new Map<string, Entry>();
  for (let i = 0; i + 46 <= dir.length && u32(dir, i) === 0x02014b50; ) {
    const nameLength = u16(dir, i + 28);
    const extraLength = u16(dir, i + 30);
    const name = text.decode(dir.subarray(i + 46, i + 46 + nameLength));
    let packed = u32(dir, i + 20);
    let full = u32(dir, i + 24);
    let offset = u32(dir, i + 42);
    for (let x = i + 46 + nameLength, end = x + extraLength; x + 4 <= end; x += 4 + u16(dir, x + 2)) {
      if (u16(dir, x) !== 1) continue;
      let y = x + 4;
      if (full === MAX) { full = u64(dir, y); y += 8; }
      if (packed === MAX) { packed = u64(dir, y); y += 8; }
      if (offset === MAX) offset = u64(dir, y);
    }
    out.set(name, { name, method: u16(dir, i + 10), packed, size: full, at: offset });
    i += 46 + nameLength + extraLength + u16(dir, i + 32);
  }
  return out;
}

export async function readEntry(src: Source, e: Entry): Promise<Uint8Array> {
  const head = await src.read(e.at, 30);
  if (head.length < 30 || u32(head, 0) !== 0x04034b50) throw new Error("zip");
  const data = await src.read(e.at + 30 + u16(head, 26) + u16(head, 28), e.packed);
  if (data.length < e.packed) throw new Error("zip");
  if (e.method === 0) return data;
  if (e.method === 8) return inflateSync(data, { out: new Uint8Array(e.size) });
  throw new Error("zip");
}
