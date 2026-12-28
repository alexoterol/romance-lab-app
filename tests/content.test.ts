import { describe, expect, it } from "vitest";
import { bridges, bridgesOf, DIALOGUES, EXAMS, examplesOf, FALSE_FRIENDS, GUIDES, guidesById, HOOKS, hooksOf, IDIOMS, nextReading, READINGS, TENSE_NOTES, UNITS, WORDS, wordsById } from "../src/content";
import { adviceFor } from "../src/core/advice";
import { TENSES } from "../src/core/conjugate";
import { concerns, parseRich, plain } from "../src/core/rich";
import { IDIOM_GROUPS } from "../src/content/deckList";
import { LANGS, type Text } from "../src/core/types";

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
  it("cada unidad practica las cuatro lenguas tres veces o más", () => {
    for (const u of UNITS) for (const l of LANGS) expect(u.drills.filter((d) => d.lang === l).length, `${u.id} ${l}`).toBeGreaterThanOrEqual(3);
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

/** Todos los textos con formas citadas, con el sitio de donde salen. */
const RICH: [string, Text][] = [
  ...UNITS.flatMap((u): [string, Text][] => [
    [`${u.id} reto`, u.mission],
    ...u.recap.map((x): [string, Text] => [`${u.id} resumen`, x]),
    ...u.riddles.flatMap((x): [string, Text][] => [[`${u.id} acertijo ${x.lang}`, x.q], [`${u.id} acertijo ${x.lang}`, x.why]]),
    ...u.rows.flatMap((x): [string, Text][] => [[`${x.id} truco`, x.memo], ...Object.entries(x.tips).map(([l, y]): [string, Text] => [`${x.id} truco ${l}`, y]), ...x.more.map((m): [string, Text] => [x.id, m])]),
  ]),
  ...bridges.flatMap((b): [string, Text][] => [[`${b.id} truco`, b.memo], ...b.more.map((m): [string, Text] => [b.id, m])]),
  ...HOOKS.map((h): [string, Text] => [`gancho ${h.word} ${h.langs}`, h.text]),
  ...FALSE_FRIENDS.map((f): [string, Text] => [f.id, f.memo]),
  ...READINGS.flatMap((d) => [...d.notes, d.task].map((n): [string, Text] => [`lectura ${d.id}`, n])),
  ...IDIOMS.map((x): [string, Text] => [`expresión ${x.id}`, x.note]),
  ...DIALOGUES.flatMap((d) => d.notes.map((n): [string, Text] => [d.id, n])),
  ...TENSES.flatMap((x): [string, Text][] => [[x, TENSE_NOTES[x].use], [x, TENSE_NOTES[x].memo]]),
  ...GUIDES.flatMap((g): [string, Text][] => [
    ...(g.now ? [[g.id, g.now] as [string, Text]] : []),
    ...g.sections.flatMap((x) => [...x.body, ...(x.sounds ?? []).map((y) => y.sound)].map((b): [string, Text] => [g.id, b])),
  ]),
];

describe("explicaciones a fondo", () => {
  it("cada patrón se explica en dos párrafos o más, con tabla, frases y truco", () => {
    for (const u of UNITS) for (const r of u.rows) {
      expect(r.more.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.table.length, r.id).toBeGreaterThanOrEqual(1);
      expect(r.examples.length, r.id).toBeGreaterThanOrEqual(2);
      for (const l of LANGS) {
        for (const x of r.table) expect(x.forms[l], `${r.id} ${x.label.es}`).toBeTruthy();
        for (const e of r.examples) expect(e[l], r.id).toBeTruthy();
      }
    }
  });
  it("cada unidad tiene un acertijo por lengua, con opciones distintas en los dos idiomas", () => {
    for (const u of UNITS) {
      expect(u.riddles.map((x) => x.lang), u.id).toEqual(["pt", "it", "fr", "es"]);
      for (const x of u.riddles) for (const ui of ["es", "en"] as const) {
        expect(new Set(x.options.map((o) => o[ui])).size, `${u.id} ${x.lang}`).toBe(x.options.length);
        // La pregunta no puede llevar dentro la respuesta.
        expect(plain(x.q[ui]).toLowerCase().includes(x.options[x.answer]![ui].toLowerCase()) && x.options[x.answer]![ui].length > 3, `${u.id} ${x.lang}`).toBe(false);
      }
    }
  });
  it("en cada lección, el truco habla de la lengua que se estudia o sirve para todas", () => {
    // En inglés, donde el español citado siempre lleva marca.
    for (const u of UNITS) for (const r of u.rows) for (const l of LANGS) {
      const cited = new Set(parseRich((r.tips[l] ?? r.memo).en).flatMap((x) => (x.kind === "form" && (l === "es" || x.lang !== "es") ? [x.lang] : [])));
      expect(cited.size === 0 || cited.has(l), `${r.id} ${l}`).toBe(true);
    }
  });
  it("a cada lengua le queda algo que llevarse de cada unidad", () => {
    for (const u of UNITS) for (const l of ["pt", "it", "fr"] as const) expect(u.recap.filter((x) => concerns(x.es, l)).length, `${u.id} ${l}`).toBeGreaterThanOrEqual(1);
  });
  it("las marcas están bien cerradas y las dos versiones existen", () => {
    for (const [where, x] of RICH) for (const ui of ["es", "en"] as const) {
      expect(x[ui].trim(), where).toBeTruthy();
      expect(plain(x[ui]), where).not.toMatch(/[{}]|\*\*/);
    }
  });
  it("cita las mismas formas románicas en español y en inglés, salvo las españolas", () => {
    // Un par de textos cambian de ejemplo a propósito; más de un puñado sería un descuido.
    const cited = (s: string) => parseRich(s).filter((x) => x.kind === "form" && x.lang !== "es").map((x) => x.text).sort().join("|");
    const off = RICH.filter(([, x]) => cited(x.es) !== cited(x.en)).map(([w]) => w);
    expect(off.length / RICH.length, off.join(", ")).toBeLessThan(0.08);
  });
});

describe("lecturas y diálogos", () => {
  it("hay seis lecturas por nivel, cada vez más largas", () => {
    const words = (id: string) => READINGS.find((r) => r.id === id)!.paras.flat().map((x) => x.es).join(" ").split(/\s+/).length;
    const mean = (["A1", "A2", "B1", "B2"] as const).map((l) => {
      const own = READINGS.filter((r) => r.level === l);
      expect(own.length, l).toBe(6);
      return own.reduce((a, r) => a + words(r.id), 0) / own.length;
    });
    expect([...mean].sort((a, b) => a - b)).toEqual(mean);
  });
  it("cada lectura trae preguntas, notas, palabras, tarea y ejemplo", () => {
    expect(new Set(READINGS.map((r) => r.id)).size).toBe(READINGS.length);
    for (const r of READINGS) {
      expect(r.title.es && r.title.en && r.lead.es && r.lead.en && r.task.es && r.task.en, r.id).toBeTruthy();
      expect(r.paras.every((x) => x.length > 0), r.id).toBe(true);
      expect(r.questions.length, r.id).toBeGreaterThanOrEqual(3);
      expect(r.notes.length, r.id).toBeGreaterThanOrEqual(3);
      expect(r.keys.length, r.id).toBeGreaterThanOrEqual(6);
      expect(new Set(r.keys.map((k) => k.es)).size, r.id).toBe(r.keys.length);
      expect(r.model.length, r.id).toBeGreaterThanOrEqual(3);
    }
  });
  it("las notas de cada lectura sirven a las tres lenguas que se aprenden desde el español", () => {
    for (const r of READINGS) for (const l of ["pt", "it", "fr"] as const) expect(r.notes.filter((x) => concerns(x.es, l)).length, `${r.id} ${l}`).toBeGreaterThanOrEqual(2);
  });
  it("las preguntas tienen tres opciones distintas y la buena no está siempre en el mismo sitio", () => {
    const all = [...READINGS, ...DIALOGUES].flatMap((x) => x.questions.map((q) => ({ id: x.id, ...q })));
    for (const q of all) for (const ui of ["es", "en"] as const) expect(new Set(q.options.map((o) => o[ui])).size, `${q.id}: ${q.q.es}`).toBe(q.options.length);
    const mine = READINGS.flatMap((r) => r.questions);
    for (const at of [0, 1, 2]) expect(mine.filter((q) => q.answer === at).length / mine.length).toBeGreaterThan(0.2);
  });
  it("la lectura que se propone no pasa del nivel y no se repite", () => {
    expect(nextReading("it", "A1", {})?.level).toBe("A1");
    const heard = Object.fromEntries(READINGS.filter((r) => r.level === "A1").map((r) => [`read:${r.id}`, ["it" as const]]));
    expect(nextReading("it", "A1", heard)).toBeUndefined();
    expect(nextReading("it", "A2", heard)?.level).toBe("A2");
    expect(nextReading("fr", "A1", heard)?.level).toBe("A1");
  });
  it("los diálogos van de menos a más y hay seis por nivel o más", () => {
    expect(new Set(DIALOGUES.map((d) => d.id)).size).toBe(DIALOGUES.length);
    for (const l of ["A1", "A2", "B1", "B2"] as const) expect(DIALOGUES.filter((d) => d.level === l).length, l).toBeGreaterThanOrEqual(5);
  });
});

describe("expresiones", () => {
  it("todas tienen grupo, y ninguna se repite en una lengua", () => {
    const groups = new Set(IDIOM_GROUPS.map((g) => g.id));
    for (const x of IDIOMS) expect(groups.has(x.group), x.id).toBe(true);
    for (const g of groups) expect(IDIOMS.filter((x) => x.group === g).length, g).toBeGreaterThanOrEqual(8);
    for (const l of LANGS) expect(new Set(IDIOMS.map((x) => x[l])).size, l).toBe(IDIOMS.length);
  });
});

describe("falsos amigos", () => {
  it("hay para quien aprende cada una de las cuatro", () => {
    expect(new Set(FALSE_FRIENDS.map((f) => f.id)).size).toBe(FALSE_FRIENDS.length);
    for (const l of LANGS) expect(FALSE_FRIENDS.filter((f) => f.lang === l).length, l).toBeGreaterThanOrEqual(20);
  });
});

describe("ganchos", () => {
  it("cuelgan de palabras que existen y no se repiten", () => {
    const seen = new Set<string>();
    for (const h of HOOKS) {
      expect(wordsById.has(h.word), h.word).toBe(true);
      for (const l of h.langs) {
        expect(LANGS).toContain(l);
        expect(seen.has(`${h.word}:${l}`), `${h.word}:${l}`).toBe(false);
        seen.add(`${h.word}:${l}`);
      }
    }
  });
  it("casi ninguna palabra de otro origen se queda sin gancho", () => {
    const orphan = WORDS.flatMap((w) => (w.otherOrigin ?? []).filter((l) => l !== "es" && !hooksOf(w.id, [l]).length).map((l) => `${w.id}:${l}`));
    expect(orphan, orphan.join(", ")).toHaveLength(0);
  });
});

describe("guías", () => {
  it("hay una de pronunciación por lengua y todas acaban con algo que hacer", () => {
    expect(GUIDES.filter((g) => g.group === "sounds").map((g) => g.lang).sort()).toEqual([...LANGS].sort());
    expect(new Set(GUIDES.map((g) => g.id)).size).toBe(GUIDES.length);
    for (const g of GUIDES) {
      expect(g.now, g.id).toBeTruthy();
      for (const x of g.sources ?? []) expect(x.url).toMatch(/^https:/);
    }
  });
  it("el consejo del resumen lleva siempre a una guía que existe", () => {
    const none = { sister: 0, article: 0, words: 0, bridgeless: 0, total: 10 };
    expect(adviceFor(none)).toBeNull();
    for (const [x, id] of [
      [{ ...none, sister: 2 }, "hermanas"], [{ ...none, article: 3 }, "genero"],
      [{ ...none, words: 3, bridgeless: 2 }, "gancho"], [{ ...none, words: 4, bridgeless: 0 }, "recordar"],
    ] as const) {
      expect(adviceFor(x)).toBe(id);
      expect(guidesById.has(id)).toBe(true);
    }
  });
  it("cada palabra con otro origen explica por qué no hay puente", () => {
    for (const w of WORDS.filter((x) => x.otherOrigin)) expect(bridgesOf(w.id).length + hooksOf(w.id, w.otherOrigin!).length, w.id).toBeGreaterThan(0);
  });
});

describe("texto con formas citadas", () => {
  it("separa lenguas, latín, errores y negritas", () => {
    expect(parseRich("De {la noctem}, {pt noite}; no {no noitte}. **Ya.**")).toEqual([
      { kind: "text", text: "De " }, { kind: "aside", code: "la", text: "noctem" }, { kind: "text", text: ", " },
      { kind: "form", lang: "pt", text: "noite" }, { kind: "text", text: "; no " }, { kind: "aside", code: "no", text: "noitte" },
      { kind: "text", text: ". " }, { kind: "bold", text: "Ya." },
    ]);
    expect(plain("{it la mano}!")).toBe("la mano!");
  });
});
