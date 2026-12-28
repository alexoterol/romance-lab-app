/**
 * Ida y vuelta con Anki en su formato de texto: una nota por línea, campos
 * separados por tabuladores y cabeceras que empiezan por "#".
 * https://docs.ankiweb.net/importing/text-files.html
 */
export interface Note { front: string; back: string; example?: string }

const SEPARATORS: Record<string, string> = { tab: "\t", comma: ",", semicolon: ";", pipe: "|", colon: ":", space: " " };

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", bull: "•", euro: "€", oelig: "œ", OElig: "Œ" };
// Los mazos antiguos escriben «&eacute;». Estos nombres van seguidos del código 160 al 255.
"nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml"
  .split(" ").forEach((k, i) => { ENTITY[k] = String.fromCharCode(160 + i); });
export const unescape = (s: string): string =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] !== "#") return ENTITY[e] ?? ENTITY[e.toLowerCase()] ?? m;
    const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
  });

/** Quita etiquetas, sonidos y huecos. Con `lines`, los saltos de línea se conservan. */
export function clean(s: string, lines = false): string {
  const text = s
    .replace(/<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\[(sound|anki):[^\]]*\]/gi, "")
    .replace(/\{\{c\d+::([\s\S]*?)(::[\s\S]*?)?\}\}/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/<\s*\/?\s*(br|div|p|li|ul|ol|tr|hr|h\d)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  const parts = unescape(text).split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  return parts.join(lines ? "\n" : " ");
}

/** Parte el texto en filas respetando las comillas, que pueden contener saltos de línea. */
function rows(text: string, sep: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); out.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}

/** `known`: el separador, cuando se sabe. Si no, se deduce de la primera línea. */
export function parseAnki(raw: string, known?: string): { notes: Note[]; skipped: number } {
  const text = raw.replace(/^\uFEFF/, "");
  const head: Record<string, string> = {};
  const lines = text.split("\n");
  let from = 0;
  for (const l of lines) {
    const m = /^#([\w ]+):(.*)$/.exec(l.trim());
    if (!m) break;
    head[m[1]!.toLowerCase()] = m[2]!.trim();
    from++;
  }
  const body = lines.slice(from).join("\n");
  const first = body.split("\n").find((l) => l.trim()) ?? "";
  const named = head.separator ? SEPARATORS[head.separator.toLowerCase()] ?? head.separator[0] : undefined;
  const sep = named ?? known ?? ["\t", "=", ";", "|", ","].find((s) => first.includes(s)) ?? "\t";
  // Estas columnas no son texto de la tarjeta.
  const meta = new Set(["guid column", "notetype column", "deck column", "tags column"].map((k) => Number(head[k]) - 1).filter((n) => n >= 0));
  const notes: Note[] = [];
  const seen = new Set<string>();
  let skipped = 0;
  for (const r of rows(body, sep)) {
    if (r.length === 1 && !r[0]!.trim()) continue;
    if (r[0]!.startsWith("#") && r.length === 1) continue;
    // Sin HTML, un salto dentro de una casilla es un salto de verdad.
    const [front, back, example] = r.filter((_, i) => !meta.has(i)).map((x) => clean(head.html === "true" ? x : x.replace(/\n/g, "<br>"), true));
    if (!front || !back || seen.has(`${front}\t${back}\t${example}`)) { skipped++; continue; }
    seen.add(`${front}\t${back}\t${example}`);
    notes.push({ front, back, ...(example ? { example } : {}) });
  }
  return { notes, skipped };
}

/** Para corregir un mazo a mano: una tarjeta por línea, con «=» entre las caras. */
export const toLines = (notes: Note[]): string =>
  notes.map((n) => [n.front, n.back, ...(n.example ? [n.example] : [])].map((x) => (/[="\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x)).join(" = ")).join("\n");

const cell = (s: string) => (/["\t\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/**
 * Un archivo que Anki importa tal cual. El ejemplo va en el reverso, debajo del
 * significado: la nota «Básica» de Anki solo tiene dos campos y perdería un tercero.
 */
export function toAnki(deck: string, notes: Note[], tag: string): string {
  return [
    "#separator:tab", "#html:false", `#deck:${deck.replace(/\n/g, " ")}`, "#tags column:3",
    ...notes.map((n) => [n.front, n.example ? `${n.back}\n${n.example}` : n.back, tag.replace(/\s+/g, "_")].map(cell).join("\t")),
    "",
  ].join("\n");
}
