/** Comprueba que la ficha de Play cabe en sus límites, que sus cifras son las del contenido y que no queda nada por rellenar. */
import { readFileSync } from "node:fs";
import app from "../app.json";
import { AD_UNIT, CONTACT } from "../src/config";
import { DIALOGUES, IDIOMS, READINGS, UNITS, VERBS, WORDS } from "../src/content";
import { PHRASES } from "../src/content/generated";

const LIMIT = { "Título": 30, "Descripción breve": 80, "Descripción completa": 4000 } as const;
const text = readFileSync("store/ficha.md", "utf8");
let bad = 0;
for (const lang of text.split(/^## /m).slice(1)) {
  const [name, ...rest] = lang.split("\n");
  for (const part of rest.join("\n").split(/^### /m).slice(1)) {
    const cut = part.indexOf("\n");
    const key = part.slice(0, cut) as keyof typeof LIMIT;
    const body = part.slice(cut).trim();
    const ok = [...body].length <= LIMIT[key];
    if (!ok) bad++;
    console.log(`${ok ? "bien" : "SOBRA"}  ${name} · ${key}: ${[...body].length}/${LIMIT[key]}`);
  }
  for (const [n, what] of [[UNITS.length, "uni"], [WORDS.length, "palabras|words"], [PHRASES.length, "frases|ready"], [VERBS.length, "verb"], [DIALOGUES.length, "di[aá]log"], [READINGS.length, "lecturas|original readings"], [IDIOMS.length, "expres"]] as const)
    if (!new RegExp(`\\b${n} (${what})`).test(lang)) { bad++; console.log(`CIFRA  ${name}: falta «${n} ${what}»`); }
}

/** Los identificadores de prueba de Google: con ellos salen anuncios que no pagan. */
const TEST = "3940256099942544";
const missing = [
  [!CONTACT, "tu correo, en CONTACT (src/config.ts)"],
  [!AD_UNIT.android, "el bloque de anuncios de AdMob, en AD_UNIT (src/config.ts)"],
  [JSON.stringify(app).includes(`${TEST}~3347511713`), "el identificador de la app en AdMob, androidAppId (app.json)"],
  [/\[(FECHA|TU [A-Z]+)\]/.test(readFileSync("store/privacidad.html", "utf8")), "los corchetes de store/privacidad.html"],
] as const;
for (const [yes, what] of missing) if (yes) { bad++; console.log(`FALTA  ${what}`); }
process.exit(bad ? 1 : 0);
