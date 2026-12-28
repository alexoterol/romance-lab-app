import { describe, expect, it } from "vitest";
import { bridges, CAN, DIALOGUES, IDIOMS, PUZZLES, READINGS, SENTENCES, UNITS, VERBS, WORDS, wordsById } from "../src/content";
import { deckIsFree, decksFor, itemsFor } from "../src/content/decks";
import { freeUnit } from "../src/core/access";
import { askAbout, dailyPuzzle, squares } from "../src/core/decipher";
import { lesson, shuffle, swapArticle, tilesOf, type Step } from "../src/core/exercises";
import { parseAnki, toLines } from "../src/core/anki";
import { keepApart, type Imported } from "../src/core/apkg";
import { AHEAD, dueBy, notices, tomorrow } from "../src/core/remind";
import { exam, LEVEL_ORDER, placementAt, placementNext } from "../src/core/level";
import { cardId, newCard, State, type Card } from "../src/core/srs";
import { countDue, cutoff, decodedRun, DEFAULTS, deckDue, EMPTY, nextLesson, parseBackup, reduce, type AppState } from "../src/core/state";
import { dictation, tidy } from "../src/core/text";
import { LANGS, type Lang } from "../src/core/types";

const rnd = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const st = { ...DEFAULTS, knows: ["es"] as Lang[], learning: ["pt", "it", "fr"] as Lang[] };
const base: AppState = { ...EMPTY, settings: st };
const at = (h: number, d = 5) => new Date(2027, 0, d, h);
const due = (when: Date, kind: "word" | "phrase" = "word"): Card => ({ ...newCard(kind, "noche", "pt", when), state: State.Review, stability: 5, reps: 2 });

describe("el día de estudio", () => {
  it("lo que vence esta noche ya toca por la mañana", () => {
    const c = due(at(22));
    const s = { ...base, cards: { [c.id]: c } };
    expect(countDue(s, at(8)).review).toBe(1);
    expect(countDue(s, at(8, 4)).review).toBe(0);
    // De madrugada todavía es el día anterior.
    expect(countDue(s, at(2)).review).toBe(0);
    const f = due(at(22), "phrase");
    expect(deckDue({ ...base, cards: { [f.id]: f } }, at(8))).toHaveLength(1);
  });
  it("cambia a las cuatro", () => {
    expect(new Date(cutoff(at(23)) + 1)).toEqual(at(4, 6));
    expect(new Date(cutoff(at(3)) + 1)).toEqual(at(4));
  });
});

describe("media lección", () => {
  const both = (u: (typeof UNITS)[number], l: Lang) => ([1, 2] as const).map((part) => lesson(u, l, wordsById, WORDS, { ...st, knows: l === "es" ? [] : ["es"], learning: [l] }, rnd(), part));
  it("ninguna mitad pasa de quince pasos, y entre las dos sale todo lo de la unidad", () => {
    for (const u of UNITS) for (const l of LANGS) {
      const [a, b] = both(u, l) as [Step[], Step[]];
      for (const x of [a, b]) { expect(x.length, `${u.id} ${l}`).toBeGreaterThanOrEqual(11); expect(x.length, `${u.id} ${l}`).toBeLessThanOrEqual(16); }
      const all = [...a, ...b];
      expect(new Set(all.flatMap((x) => (x.kind === "row" ? [x.row.id] : []))).size).toBe(u.rows.length);
      expect(new Set(all.flatMap((x) => (x.kind === "cloze" ? [x.drill.id] : []))).size).toBe(u.drills.filter((d) => d.lang === l).length);
      expect(new Set(all.flatMap((x) => (x.kind === "meet" ? x.words.map((w) => w.id) : []))).size).toBe(10);
      expect(all.some((x) => x.kind === "choose" && x.listen)).toBe(true);
    }
  });
  it("las palabras llegan antes que la explicación", () => {
    for (const u of UNITS) { const [a] = both(u, "it"); expect(a!.findIndex((x) => x.kind === "choose")).toBeLessThan(a!.findIndex((x) => x.kind === "row")); }
  });
  it("con las fichas se puede montar la frase, y la que sobra no es de esa lengua", () => {
    for (const u of UNITS) for (const l of LANGS) for (const x of both(u, l).flat()) {
      if (x.kind !== "order") continue;
      const left = [...x.tiles];
      for (const t of tilesOf(x.sentence[l])) { const i = left.indexOf(t); expect(i, x.sentence[l]).toBeGreaterThan(-1); left.splice(i, 1); }
      expect(left.length).toBeLessThanOrEqual(1);
      if (left[0]) expect(tilesOf(x.sentence[l]).map(tidy)).not.toContain(tidy(left[0]));
    }
  });
  it("no separa los signos del francés de su palabra", () => {
    expect(tilesOf("Tu viens d'où ?")).toEqual(["Tu", "viens", "d'où\u00a0?"]);
  });
  it("cambia el artículo como toca en cada lengua", () => {
    const f = (id: string, l: Lang) => swapArticle(wordsById.get(id)!.forms[l], l);
    expect(f("noche", "pt")).toBe("o noite");
    expect(f("noche", "it")).toBe("il notte");
    expect(f("noche", "fr")).toBe("le nuit");
    expect(f("escuela", "it")).toBe("lo scuola");
    expect(f("agua", "it")).toBeNull();
    expect(f("comer", "pt")).toBeNull();
  });
});

describe("por dónde se empieza", () => {
  it("la primera mitad deja la lección a medias, y la segunda la cierra", () => {
    const a = nextLesson(base, UNITS)!;
    expect([a.unit.id, a.lang, a.part]).toEqual(["genero", "pt", 1]);
    const s1 = reduce(base, { type: "finishLesson", unit: "genero", lang: "pt", part: 1 });
    expect(nextLesson(s1, UNITS)).toMatchObject({ lang: "pt", part: 2 });
    const s2 = reduce(s1, { type: "finishLesson", unit: "genero", lang: "pt", part: 2 });
    expect(s2.done).toEqual({ genero: ["pt"] });
    expect(s2.half).toEqual([]);
  });
  it("quien ya sabe algo empieza más arriba, sin romper el escalonado", () => {
    let s = reduce(base, { type: "place", lang: "pt", unit: "pronombres" });
    expect(nextLesson(s, UNITS)!.unit.id).toBe("pronombres");
    for (const u of ["pronombres", "preposiciones"]) s = reduce(s, { type: "finishLesson", unit: u, lang: "pt" });
    expect(nextLesson(s, UNITS)).toMatchObject({ lang: "it", unit: { id: "genero" } });
  });
  it("sin comprar, las otras lenguas no se quedan esperando a una lección cerrada", () => {
    const open = (u: (typeof UNITS)[number], l: Lang) => freeUnit(u, l, s);
    let s = base;
    const seen: string[] = [];
    for (let n = nextLesson(s, UNITS, open); n; n = nextLesson(s, UNITS, open)) { seen.push(`${n.lang}${n.unit.n}`); s = reduce(s, { type: "finishLesson", unit: n.unit.id, lang: n.lang }); }
    expect(seen).toHaveLength(27);
    expect(new Set(seen).size).toBe(27);
  });
  it("sin comprar, quien empezó más arriba hace la muestra y después lo que le queda del A1", () => {
    let s: AppState = reduce({ ...base, settings: { ...st, learning: ["it"] } }, { type: "place", lang: "it", unit: "pasado" });
    const open = (u: (typeof UNITS)[number], l: Lang) => freeUnit(u, l, s);
    const seen: string[] = [];
    for (let n = nextLesson(s, UNITS, open); n; n = nextLesson(s, UNITS, open)) { seen.push(n.unit.id); s = reduce(s, { type: "finishLesson", unit: n.unit.id, lang: n.lang }); }
    expect(seen.slice(0, 2)).toEqual(["pasado", "genero"]);
    expect(seen).toHaveLength(10);
  });
  it("la prueba sube mientras se acierta y para en el primer fallo", () => {
    const q = placementAt(UNITS, "A2", "it", rnd());
    expect(q).toHaveLength(4);
    expect(new Set(q.map((x) => x.kind === "cloze" && x.unit)).size).toBe(4);
    expect(placementNext(UNITS, "A2", q, [true, false, true, true])).toEqual({ level: "B1" });
    expect(placementNext(UNITS, "A2", q, [true, false, true, false])).toEqual({ start: (q[1] as { unit: string }).unit });
    expect(placementNext(UNITS, "A2", q, [false, false, true, true])).toEqual({ start: "pronombres" });
    expect(placementNext(UNITS, "B2", q, [true, true, true, true])).toEqual({ all: true });
  });
  it("la muestra gratis no cambia al repetir la prueba", () => {
    const a = reduce(base, { type: "place", lang: "it", unit: "pasado" });
    const b = reduce(a, { type: "place", lang: "it", unit: "subjuntivo" });
    expect(b.placed.it).toBe("subjuntivo");
    expect(b.sample.it).toBe("pasado");
    expect(freeUnit(UNITS.find((u) => u.id === "subjuntivo")!, "it", b)).toBe(false);
  });
});

describe("examen de nivel", () => {
  it("trae veinte preguntas con la buena entre opciones distintas, en cada nivel y lengua", () => {
    for (const level of LEVEL_ORDER) for (const l of LANGS) {
      const q = exam(UNITS, WORDS, level, l, { ...st, knows: l === "es" ? ["it"] : ["es"], learning: [l] }, rnd());
      expect(q, `${level} ${l}`).toHaveLength(20);
      for (const x of q) {
        if (x.kind === "hear") { expect(new Set(x.options.map((o) => o.es)).size).toBe(3); expect(x.options).toContain(x.answer); }
        else { expect(new Set<unknown>(x.options).size).toBe(x.options.length); expect(x.options).toContain(x.answer); }
      }
    }
  });
  it("cada unidad dice qué se sabe hacer al terminarla", () => {
    expect(Object.keys(CAN)).toEqual(UNITS.map((u) => u.id));
  });
});

describe("dictado", () => {
  it("una palabra olvidada no hace fallar las demás", () => {
    const r = dictation("Ho dimenticato le chiavi a casa.", "ho dimenticato chiavi a casa");
    expect(r.words.map((x) => x.mark)).toEqual(["ok", "ok", "missing", "ok", "ok", "ok"]);
    expect([r.right, r.total]).toEqual([5, 6]);
  });
  it("distingue una tilde, una errata y una palabra de más", () => {
    expect(dictation("A resposta não é correta", "a resposta nao é correta").words[2]!.mark).toBe("accent");
    expect(dictation("La nuit est longue", "la nuit est longe").words[3]!.mark).toBe("wrong");
    expect(dictation("Je viens", "je ne viens").words.map((x) => x.mark)).toEqual(["ok", "extra", "ok"]);
  });
  it("separa lo que va con apóstrofo", () => {
    expect(dictation("L'acqua è fredda", "l acqua è fredda").right).toBe(4);
  });
});

describe("Descifra", () => {
  it("hay para casi un año y cada frase pregunta tres palabras o más", () => {
    expect(PUZZLES.length).toBeGreaterThan(300);
    for (const p of PUZZLES) expect(p.words.length).toBeGreaterThanOrEqual(3);
  });
  it("cada pregunta se ve en la frase y tiene tres opciones distintas", () => {
    for (const [i, p] of PUZZLES.entries()) {
      const l = (["pt", "it", "fr"] as const)[i % 3]!;
      const s = SENTENCES[p.s]!;
      for (const a of askAbout(p, l, "es", wordsById, WORDS, st, s, rnd())) {
        expect(tidy(s[l]), a.word.id).toContain(a.shown);
        expect(new Set(a.options).size, `${a.word.id} ${l}`).toBe(3);
        expect(a.options).toContain(a.answer);
      }
    }
  });
  it("no se repite en meses y prefiere una lengua que no se estudia", () => {
    const list = Array.from({ length: 300 }, (_, i) => dailyPuzzle(PUZZLES, new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), { knows: ["es"], learning: ["pt"] }, wordsById));
    for (const l of ["it", "fr"]) { const mine = list.filter((x) => x.lang === l); expect(mine).toHaveLength(150); expect(new Set(mine.map((x) => x.puzzle.s)).size).toBe(150); }
    expect(dailyPuzzle(PUZZLES, "2026-12-27", st, wordsById).n).toBe(1);
  });
  it("no pregunta lo que se escribe igual en la lengua de uno", () => {
    for (let i = 0; i < 60; i++) {
      const d = dailyPuzzle(PUZZLES, new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), st, wordsById);
      const asks = askAbout(d.puzzle, d.lang, "es", wordsById, WORDS, st, SENTENCES[d.puzzle.s]!, rnd());
      expect(asks.length).toBeGreaterThanOrEqual(3);
      for (const a of asks) expect(a.word.forms[d.lang].bare).not.toBe(a.word.forms.es.bare);
    }
  });
  it("cuenta los días seguidos y se comparte sin la frase", () => {
    const s = { ...base, decoded: { "2027-01-03": "222", "2027-01-04": "210" } };
    expect(decodedRun(s, at(9))).toBe(2);
    expect(squares("210")).toBe("🟩🟨🟥");
  });
});

describe("qué es gratis", () => {
  it("el A1 entero, y nunca se cierra lo propio", () => {
    const items = itemsFor("it", st, "es");
    const mine = { id: "a1", name: "Mío", lang: "it" as const, cards: [{ id: "1", front: "a", back: "b" }] };
    const decks = decksFor("it", items, [mine], ["word:noche"], {});
    const free = decks.filter((d) => deckIsFree(d.id, [mine])).map((d) => d.id);
    expect(free).toEqual(expect.arrayContaining(["A1", "saludar", "x-animales", "r-gato", "a1", "saved"]));
    expect(free).not.toEqual(expect.arrayContaining(["A2"]));
    expect(free).not.toContain("own");
    expect(UNITS.filter((u) => freeUnit(u, "it", base))).toHaveLength(9);
    expect(DIALOGUES.filter((d) => d.level === "A1").length).toBeGreaterThanOrEqual(6);
    expect([VERBS.length, IDIOMS.length]).toEqual([78, 126]);
    expect(bridges.length).toBeGreaterThan(10);
    // Lo que promete la pantalla de compra.
    const refs = (list: typeof decks) => new Set(list.flatMap((d) => d.items.map((x) => `${x.kind}:${x.ref}`)));
    expect(refs(decks).size - refs(decks.filter((d) => deckIsFree(d.id, [mine]))).size).toBeGreaterThanOrEqual(2500);
    expect(UNITS.length - 9).toBe(26);
    expect(READINGS.filter((x) => x.level !== "A1")).toHaveLength(18);
    expect(DIALOGUES.filter((x) => x.level !== "A1")).toHaveLength(18);
  });
});

describe("copias de versiones anteriores", () => {
  it("una de la 0.6 se abre con lo nuevo vacío", () => {
    const { placed: _a, sample: _b, half: _c, plan: _d, exams: _e, decoded: _f, ...old } = base;
    const s = parseBackup(JSON.stringify(old))!;
    expect([s.placed, s.half, s.plan.done, s.exams, s.decoded]).toEqual([{}, [], [], {}, {}]);
    expect(shuffle([1, 2, 3], rnd())).toHaveLength(3);
  });
});

describe("recordatorios", () => {
  const c = due(at(9, 6));
  const s = { ...base, settings: { ...st, remind: 19 * 60 }, cards: { [c.id]: c } };
  it("sin hora elegida no se avisa", () => expect(notices(base, at(8))).toEqual([]));
  it("uno al día durante una semana, con lo que toca, y el último se despide", () => {
    const n = notices(s, at(8));
    expect(n).toHaveLength(AHEAD + 1);
    expect(n[0]!.at).toEqual(at(19));
    expect(n[0]!.text.es).toContain("no hay repasos");
    expect(n[1]!.text.es).toContain("1 repaso para hoy: 1 minuto");
    expect(n[n.length - 1]!.text.es).toContain("No aviso más");
  });
  it("si ya se ha estudiado, o la hora pasó, hoy no molesta", () => {
    expect(notices({ ...s, days: { "2027-01-05": { pt: { n: 3, ok: 3, fresh: 0 } } } }, at(8))[0]!.at).toEqual(at(19, 6));
    expect(notices(s, at(20))[0]!.at).toEqual(at(19, 6));
  });
  it("cuenta lo de mañana", () => {
    expect(tomorrow(s, at(8))).toBe(1);
    expect(dueBy(s, at(8))).toBe(0);
  });
});

describe("mazos traídos de fuera", () => {
  const pack = (id: string, cards: string[]): Imported => ({
    decks: [{ id, name: "Default", lang: "it", cards: cards.map((x) => ({ id: x, front: x, back: x })) }],
    cards: cards.map((x) => newCard("mine", `${id}/${x}`, "it", at(8), "read")),
    files: [{ deck: id, file: "a.mp3", name: "0" }], skipped: 0, suspended: 0,
  });
  it("otro paquete con el mismo nombre entra aparte y no pisa el primero", () => {
    const first = pack("a1", ["x", "y"]);
    const r = keepApart(pack("a1", ["z"]), first.decks, "k");
    expect(r.decks[0]!.id).toBe("a1-k");
    expect(r.files[0]!.deck).toBe("a1-k");
    expect(r.cards[0]).toMatchObject({ ref: "a1-k/z", id: cardId("mine", "a1-k/z", "it", "read") });
  });
  it("el mismo paquete actualiza el que ya estaba", () => {
    const again = pack("a1", ["y", "z"]);
    expect(keepApart(again, pack("a1", ["x", "y"]).decks, "k")).toBe(again);
  });
  it("el que entró aparte se actualiza en su sitio, sin crear otro", () => {
    const one = pack("a1", ["x"]).decks[0]!;
    const two = keepApart(pack("a1", ["z"]), [one], "k").decks[0]!;
    expect(keepApart(pack("a1", ["z", "w"]), [one, two], "q").decks[0]!.id).toBe("a1-k");
  });
  it("al corregir un mazo se entiende la primera tarjeta aunque tenga dos líneas", () => {
    const notes = [{ front: "bom dia\nboa tarde", back: "buenos días, buenas tardes" }, { front: "sim, claro", back: "sí" }];
    expect(parseAnki(toLines(notes), "=").notes).toEqual(notes);
  });
});
