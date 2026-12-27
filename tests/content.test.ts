import { describe, expect, it } from "vitest";
import { bridges, DIALOGUES, EXAMS, examplesOf, FALSE_FRIENDS, UNITS, WORDS, wordsById } from "../src/content";
import { LANGS } from "../src/core/types";

describe("contenido", () => {
  it("tiene las cuatro formas en todas las palabras, y género en los sustantivos", () => {
    for (const w of WORDS) for (const l of LANGS) {
      expect(w.forms[l].full, `${w.id}.${l}`).toBeTruthy();
      if (w.pos === "n") expect(w.forms[l].gender, `${w.id}.${l}`).toMatch(/^[mf]$/);
    }
  });
  it("no repite ids", () => {
    const drills = UNITS.flatMap((u) => u.drills.map((d) => d.id));
    expect(new Set(drills).size).toBe(drills.length);
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
  });
  it("las unidades y los puentes solo citan palabras que existen", () => {
    for (const u of UNITS) for (const w of u.words) expect(wordsById.has(w), `${u.id} → ${w}`).toBe(true);
    for (const b of bridges) {
      expect(b.words.length, b.id).toBeGreaterThanOrEqual(3);
      for (const w of b.words) expect(wordsById.has(w), `${b.id} → ${w}`).toBe(true);
    }
  });
  it("cada hueco tiene la respuesta entre opciones distintas y un solo hueco", () => {
    for (const u of UNITS) for (const d of u.drills) {
      expect(d.options).toContain(d.answer);
      expect(new Set(d.options).size, d.id).toBe(d.options.length);
      expect(d.sentence.split("___").length, d.id).toBe(2);
    }
  });
  it("cada unidad practica portugués, italiano y francés tres veces o más", () => {
    for (const u of UNITS) for (const l of ["pt", "it", "fr"] as const) expect(u.drills.filter((d) => d.lang === l).length, `${u.id} ${l}`).toBeGreaterThanOrEqual(3);
  });
  it("explicaciones, diálogos y fichas están en los dos idiomas de la interfaz", () => {
    const texts = [
      ...UNITS.flatMap((u) => [u.title, u.intro, ...u.rows.flatMap((r) => [r.title, r.text]), ...u.drills.flatMap((d) => [d.meaning, d.why])]),
      ...bridges.flatMap((b) => [b.title, b.text]),
      ...DIALOGUES.flatMap((d) => [d.title, d.place, ...d.questions.flatMap((q) => [q.q, ...q.options])]),
      ...EXAMS.flatMap((e) => [e.validity, e.note]),
      ...FALSE_FRIENDS.flatMap((f) => [f.looksLike, f.means]),
    ];
    for (const t of texts) { expect(t.es.trim()).toBeTruthy(); expect(t.en.trim()).toBeTruthy(); }
  });
  it("casi todas las palabras de uso diario tienen una frase de ejemplo", () => {
    const daily = WORDS.filter((w) => w.theme !== "cultas");
    expect(daily.filter((w) => examplesOf(w.id).length).length / daily.length).toBeGreaterThan(0.95);
  });
});
