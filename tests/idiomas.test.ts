import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { textIn } from "../src/content/i18n";
import { TRANSLATIONS } from "../src/content/translations";
import { hash } from "../src/core/text";
import { UI_LANGS } from "../src/core/types";

const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
const code = ["src/screens", "src/ui", "src/core"].flatMap(files).map((f) => ({ f, src: fs.readFileSync(f, "utf8") })).concat({ f: "App.tsx", src: fs.readFileSync("App.tsx", "utf8") });
const STR = String.raw`"((?:[^"\\]|\\.)*)"`;

describe("la app en las cinco lenguas", () => {
  it("los textos fijos de la interfaz están traducidos", () => {
    const fixed = code.flatMap(({ f, src }) => [...src.matchAll(new RegExp(String.raw`\bL\(\s*${STR},\s*${STR}\s*\)`, "g"))].map((m) => ({ f, es: JSON.parse(`"${m[1]}"`), en: JSON.parse(`"${m[2]}"`) })));
    expect(fixed.length).toBeGreaterThan(300);
    expect(fixed.filter((t) => t.es !== t.en && !TRANSLATIONS[hash(t.es)]).map((t) => `${t.f}: ${t.es}`)).toEqual([]);
  });

  it("los textos con valores dentro llevan su versión en portugués, italiano y francés", () => {
    const calls = code.flatMap(({ f, src }) => [...src.matchAll(/\bL\(\s*`/g)].map((m) => ({ f, src: src.slice(m.index, m.index + 1600) })));
    expect(calls.length).toBeGreaterThan(100);
    expect(calls.filter((c) => !/\bpt: ?[`"]/.test(c.src) || !/\bit: ?[`"]/.test(c.src) || !/\bfr: ?[`"]/.test(c.src)).map((c) => `${c.f}: ${c.src.slice(0, 60)}`)).toEqual([]);
  });

  it("cada traducción tiene las tres lenguas y las citas bien cerradas", () => {
    for (const row of Object.values(TRANSLATIONS)) {
      expect(row).toHaveLength(3);
      for (const t of row) {
        expect(t.trim()).not.toBe("");
        expect(t.replace(/\{(es|pt|it|fr|la|en|no) [^{}]+\}/g, ""), t).not.toMatch(/[{}¦]/);
      }
    }
  });

  it("sin traducción, el texto sale en español", () => {
    const t = { es: "un texto que nadie ha traducido", en: "a text nobody has translated" };
    expect(UI_LANGS.map((ui) => textIn(t, ui))).toEqual([t.es, t.en, t.es, t.es, t.es]);
  });
});
