import { BRIDGES } from "../src/content/bridges";
import { UNITS } from "../src/content/units";
import { WORDS } from "../src/content/generated";
import { LANGS } from "../src/core/types";
const ids = new Map(WORDS.map((w) => [w.id, w]));
for (const u of UNITS) for (const w of u.words) if (!ids.has(w)) console.log("unidad", u.id, "→", w);
for (const b of BRIDGES) for (const w of b.words) {
  const x = ids.get(w);
  if (!x) { console.log("puente", b.id, "→", w); continue; }
  for (const l of LANGS) if (!x.otherOrigin?.includes(l) && !new RegExp(b.mark[l], "i").test(x.forms[l].bare)) console.log("sin marca", b.id, w, l, x.forms[l].bare);
}
for (const b of BRIDGES.filter((b) => b.kind === "ending")) {
  const ws = WORDS.filter((w) => w.ending === b.id);
  if (!ws.length) console.log("vacío", b.id);
  for (const w of ws) for (const l of LANGS) if (!new RegExp(b.mark[l], "i").test(w.forms[l].bare)) console.log("excepción", b.id, l, w.forms[l].bare);
}
