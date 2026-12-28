/**
 * Lector de bases de datos SQLite, solo de lectura y sin consultas: recorre una
 * tabla de principio a fin. Es lo único que hace falta para abrir un mazo de
 * Anki, y así funciona igual en Android, en iOS y en el navegador.
 * https://www.sqlite.org/fileformat2.html
 */
export type Value = number | string | Uint8Array | null;

interface Table { root: number; columns: string[]; rowid: boolean }

export class Database {
  private page: number;
  private usable: number;
  private text = new TextDecoder();
  private tables = new Map<string, Table>();

  /** Lanza "sqlite" si no es una base de datos o usa un texto que no sea UTF-8. */
  constructor(private b: Uint8Array) {
    if (b.length < 512 || this.text.decode(b.subarray(0, 15)) !== "SQLite format 3") throw new Error("sqlite");
    const size = (b[16]! << 8) | b[17]!;
    this.page = size === 1 ? 65536 : size;
    this.usable = this.page - b[20]!;
    if (this.u32(56) > 1) throw new Error("sqlite");
    this.walk(1, (payload) => {
      const [type, name, , root, sql] = this.record(payload, [0, 1, 2, 3, 4]);
      if (type === "table" && typeof sql === "string") this.tables.set(String(name), { root: Number(root), ...columnsOf(sql) });
    });
  }

  has(table: string) {
    return this.tables.has(table);
  }

  /** Llama a `row` con las columnas pedidas, en ese orden. Una que no exista llega como null. */
  each(table: string, columns: string[], row: (values: Value[]) => void) {
    const t = this.tables.get(table);
    if (!t) return;
    const at = columns.map((c) => t.columns.indexOf(c));
    const id = t.rowid ? at.map((i) => i >= 0) : [];
    this.walk(t.root, (payload, rowid) => {
      const v = this.record(payload, at);
      // La clave entera no se guarda en la fila: su sitio está vacío y el valor es el número de fila.
      if (t.rowid) for (let i = 0; i < v.length; i++) if (v[i] === null && id[i] && t.columns[at[i]!] === "id") v[i] = rowid;
      row(v);
    });
  }

  private u16 = (i: number) => (this.b[i]! << 8) | this.b[i + 1]!;
  private u32 = (i: number) => ((this.u16(i) << 16) | this.u16(i + 2)) >>> 0;

  private next = 0;
  /** Entero de longitud variable. Deja en `next` dónde sigue la lectura. */
  private varint(b: Uint8Array, i: number): number {
    let v = 0;
    for (let k = 0; k < 8; k++) {
      const c = b[i++]!;
      v = v * 128 + (c & 127);
      if (c < 128) { this.next = i; return v; }
    }
    this.next = i + 1;
    return v * 256 + b[i]!;
  }

  private walk(n: number, row: (payload: Uint8Array, rowid: number) => void, depth = 0) {
    const start = (n - 1) * this.page;
    // Una base dañada podría apuntar fuera o a sí misma.
    if (n < 1 || start + this.page > this.b.length || depth > 40) throw new Error("sqlite");
    const h = start + (n === 1 ? 100 : 0);
    const type = this.b[h]!;
    const cells = this.u16(h + 3);
    const inner = type === 5 || type === 2;
    const isTable = type === 5 || type === 13;
    if (!inner && type !== 13 && type !== 10) throw new Error("sqlite");
    for (let c = 0; c < cells; c++) {
      let i = start + this.u16(h + (inner ? 12 : 8) + c * 2);
      if (inner) { this.walk(this.u32(i), row, depth + 1); i += 4; }
      if (inner && isTable) continue;
      const size = this.varint(this.b, i);
      i = this.next;
      let rowid = 0;
      if (isTable) { rowid = this.varint(this.b, i); i = this.next; }
      row(this.payload(i, size, isTable), rowid);
    }
    if (inner) this.walk(this.u32(h + 8), row, depth + 1);
  }

  /** Lo que no cabe en la página sigue en una cadena de páginas aparte. */
  private payload(i: number, size: number, isTable: boolean): Uint8Array {
    const u = this.usable;
    const max = isTable ? u - 35 : Math.floor(((u - 12) * 64) / 255) - 23;
    if (size <= max) return this.b.subarray(i, i + size);
    const min = Math.floor(((u - 12) * 32) / 255) - 23;
    const k = min + ((size - min) % (u - 4));
    const local = k <= max ? k : min;
    if (size > this.b.length) throw new Error("sqlite");
    const out = new Uint8Array(size);
    out.set(this.b.subarray(i, i + local));
    let done = local;
    let p = this.u32(i + local);
    while (done < size) {
      const at = (p - 1) * this.page;
      if (p < 1 || at + this.page > this.b.length) throw new Error("sqlite");
      const n = Math.min(u - 4, size - done);
      out.set(this.b.subarray(at + 4, at + 4 + n), done);
      done += n;
      p = this.u32(at);
    }
    return out;
  }

  private record(p: Uint8Array, want: number[]): Value[] {
    const out: Value[] = want.map(() => null);
    const head = this.varint(p, 0);
    let h = this.next;
    let at = head;
    const last = Math.max(...want);
    for (let c = 0; h < head && c <= last; c++) {
      const type = this.varint(p, h);
      h = this.next;
      const size = type >= 12 ? (type - 12) >> 1 : type < 5 ? type : type === 5 ? 6 : type < 8 ? 8 : 0;
      for (let w = 0; w < want.length; w++) if (want[w] === c) out[w] = this.value(p, at, type, size);
      at += size;
    }
    return out;
  }

  private value(p: Uint8Array, at: number, type: number, size: number): Value {
    if (type === 0) return null;
    if (type === 8 || type === 9) return type - 8;
    if (type >= 12) {
      const s = p.subarray(at, at + size);
      return type % 2 ? this.text.decode(s) : s;
    }
    const v = new DataView(p.buffer, p.byteOffset + at, size);
    if (type === 7) return v.getFloat64(0);
    if (type === 1) return v.getInt8(0);
    if (type === 2) return v.getInt16(0);
    if (type === 3) return v.getInt8(0) * 65536 + v.getUint16(1);
    if (type === 4) return v.getInt32(0);
    if (type === 5) return v.getInt16(0) * 2 ** 32 + v.getUint32(2);
    return v.getInt32(0) * 2 ** 32 + v.getUint32(4);
  }
}

/** Los nombres de las columnas salen de la orden que creó la tabla. */
function columnsOf(sql: string): { columns: string[]; rowid: boolean } {
  const bare = sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "");
  const body = bare.slice(bare.indexOf("(") + 1, bare.lastIndexOf(")"));
  const columns: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= body.length; i++) {
    const c = body[i];
    if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (i === body.length || (c === "," && !depth)) {
      const word = body.slice(from, i).trim().split(/[\s(]/)[0]!.replace(/["'`[\]]/g, "");
      if (word && !/^(primary|unique|foreign|check|constraint)$/i.test(word)) columns.push(word.toLowerCase());
      from = i + 1;
    }
  }
  return { columns, rowid: !/without\s+rowid\s*;?\s*$/i.test(bare) };
}
