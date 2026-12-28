import { describe, expect, it } from "vitest";
import { DIALOGUES, READINGS, SENTENCES, UNITS } from "../src/content";
import { linesFor, sayable } from "../src/content/aloud";
import { soundOf, TIP_MAP, tipsFor } from "../src/content/soundTips";
import { BATCH, countLines, LADDER, nextSpoken, queueOf, type Line, type Spoken } from "../src/core/aloud";
import { inWords, readings } from "../src/core/digits";
import { milestones } from "../src/core/milestones";
import { hasSilentEnt } from "../src/core/sounds";
import { missed, understood, wordsOf } from "../src/core/spoken";
import { grade, newCard, Rating } from "../src/core/srs";
import { DEFAULTS, EMPTY, parseBackup, reduce, streak, streakOf, type AppState } from "../src/core/state";
import { LANGS, type Lang } from "../src/core/types";

const day = (n: number) => new Date(2026, 0, 1 + n, 10);
const key = (n: number) => { const d = day(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const base: AppState = { ...EMPTY, settings: { ...DEFAULTS, knows: ["es"], learning: ["pt", "it", "fr"] } };
const marks = (s: string, got: string, l: Lang) => understood(s, [got], l).words.map((x) => x.mark);
/** Todas las frases que se pueden llegar a decir. */
const ALL = [...SENTENCES, ...UNITS.flatMap((u) => u.rows.flatMap((r) => [r.example, ...r.examples])), ...READINGS.flatMap((r) => r.paras.flat()), ...DIALOGUES.flatMap((d) => d.lines.map((x) => x.s))];

describe("lo que entendió el teléfono", () => {
  it("es clara si están todas, sin mirar mayúsculas ni signos", () => {
    expect(understood("Il libro è nuovo.", ["il libro è nuovo"], "it")).toMatchObject({ clarity: 2, score: 1, heard: "il libro è nuovo" });
  });
  it("señala la que falta y la que casi", () => {
    expect(marks("O livro é novo.", "o livro é", "pt")).toEqual(["ok", "ok", "ok", "lost"]);
    expect(marks("Los coches rojos", "los coches brojos", "es")).toEqual(["ok", "ok", "near"]);
    expect(missed(understood("O livro é novo.", ["o livro é"], "pt"))).toEqual([3]);
  });
  it("sin ninguna palabra, no se entendió", () => {
    expect(understood("Soy profesor.", [], "es")).toMatchObject({ clarity: 0, score: 0, heard: "" });
  });
  it("lo que suena igual vale, se escriba como se escriba", () => {
    const same: [Lang, string, string][] = [
      ["fr", "Elles chantent bien.", "elle chante bien"], ["fr", "Il a mangé.", "il a manger"], ["fr", "Ce livre-ci est à moi.", "ce livre s'y est à moi"],
      ["es", "Tuvo un hijo.", "tubo un ijo"], ["it", "Ho mangiato.", "o mangiato"], ["it", "L'ho visto.", "lo visto"], ["es", "Lo veo.", "lo ve o"],
    ];
    for (const [l, a, b] of same) expect(understood(a, [b], l).clarity, a).toBe(2);
  });
  it("no junta lo que solo junta quien aprende", () => {
    expect(marks("la palla", "la pala", "it").slice(-1)[0]).not.toBe("ok");
    expect(marks("el perro", "el pero", "es").slice(-1)[0]).not.toBe("ok");
    expect(marks("deux poissons", "deux poisons", "fr").slice(-1)[0]).not.toBe("ok");
  });
  it("una segunda opción suaviza un fallo, pero no lo aprueba", () => {
    const x = understood("Hablo español.", ["blanco español", "hablo español"], "es");
    expect(x.words[0]!.mark).toBe("near");
    expect(x.clarity).toBe(1);
  });
  it("todas las frases de la app pasan si se oyen tal cual", () => {
    const bad = LANGS.flatMap((l) => ALL.filter((x) => sayable(x[l]) && understood(x[l], [x[l]], l).clarity !== 2).map((x) => `${l}: ${x[l]}`));
    expect(bad).toEqual([]);
  });
  it("y ninguna pasa por otra", () => {
    const flat = (x: string) => x.toLowerCase().replace(/[^\p{L}]/gu, "");
    const bad = LANGS.flatMap((l) => SENTENCES.filter((x, i) => { const y = SENTENCES[(i * 7 + 13) % SENTENCES.length]!; return !flat(y[l]).includes(flat(x[l])) && understood(x[l], [y[l]], l).clarity === 2; }).map((x) => x[l]));
    expect(bad).toEqual([]);
  });
});

describe("cifras", () => {
  it("se leen en las cuatro lenguas", () => {
    expect(LANGS.map((l) => inWords(28, l))).toEqual(["veintiocho", "vinte e oito", "ventotto", "vingt-huit"]);
    expect(LANGS.map((l) => inWords(91, l))).toEqual(["noventa y uno", "noventa e um", "novantuno", "quatre-vingt-onze"]);
    expect(LANGS.map((l) => inWords(1492, l))).toEqual(["mil cuatrocientos noventa y dos", "mil quatrocentos e noventa e dois", "millequattrocentonovantadue", "mille quatre cent quatre-vingt-douze"]);
    expect([inWords(71, "fr"), inWords(80, "fr"), inWords(200, "fr"), inWords(100, "es"), inWords(23, "it")]).toEqual(["soixante et onze", "quatre-vingts", "deux cents", "cien", "ventitré"]);
  });
  it("también las horas, los precios y el género", () => {
    expect(readings("alle 7:30", "it")[0]).toBe("alle sette e mezza");
    expect(readings("à 7 h", "fr")[0]).toBe("à sept heures");
    expect(readings("2 maçãs", "pt")).toContain("duas maçãs");
    const same: [Lang, string, string][] = [
      ["es", "Me levanto a las siete.", "me levanto a las 7"], ["es", "Cuesta veinticinco euros.", "cuesta 25 €"], ["it", "Ho vent'anni.", "ho 20 anni"],
      ["pt", "Comprei duas maçãs.", "comprei 2 maçãs"], ["fr", "Il est sept heures et demie.", "il est 7h30"],
    ];
    for (const [l, a, b] of same) expect(understood(a, [b], l).clarity, a).toBe(2);
  });
});

describe("consejos de sonido", () => {
  it("cada uno existe en la guía de su lengua, en los dos idiomas", () => {
    for (const l of LANGS) for (const [spell] of TIP_MAP[l]) { const x = soundOf(l, spell); expect(x?.es && x.en, `${l} ${spell}`).toBeTruthy(); }
  });
  it("no se repiten y llegan hasta dos", () => {
    const x = tipsFor(["perro", "¿Rojo?", "año"], "es");
    expect(x.map((y) => [y.word, y.spell])).toEqual([["perro", "r / rr"], ["Rojo", "j, ge, gi"]]);
    expect(tipsFor(["me"], "es")).toEqual([]);
  });
  it("aciertan en los casos traicioneros", () => {
    const of = (w: string, l: Lang) => tipsFor([w], l)[0]?.spell;
    expect(of("bien", "fr")).toBe("in, ain, un");
    expect(of("patience", "fr")).toBe("an, en");
    expect(of("étudient", "fr")).not.toBe("an, en");
    expect(of("l'argent", "fr")).toBe("an, en");
    expect(of("farmacia", "it")).not.toBe("cia, cio");
    expect(of("uscire", "it")).toBe("sce, sci");
    expect(["écrivent", "étudient", "parlent"].every(hasSilentEnt)).toBe(true);
    expect(["argent", "vraiment", "accident", "client"].some(hasSilentEnt)).toBe(false);
  });
});

describe("cuándo vuelve una frase", () => {
  const clear = { clarity: 2 as const, tries: 1, missed: [] };
  const wait = (x: Spoken, y: Spoken) => x[2] - y[2];
  const zero = nextSpoken(undefined, { clarity: 0, tries: 1, missed: [1] }, day(0));
  it("sube la escalera si sale clara a la primera, y se queda en el último peldaño", () => {
    let x: Spoken | undefined;
    const got = [...LADDER, 0].map(() => { x = nextSpoken(x, clear, day(0)); return wait(x, zero); });
    expect(got).toEqual([...LADDER, LADDER.slice(-1)[0]]);
  });
  it("a la tercera cuenta, pero se empieza de nuevo; y si no sale, vuelve ya con lo que falló", () => {
    expect(nextSpoken([2, 4, 0, []], { ...clear, tries: 3 }, day(0)).slice(0, 2)).toEqual([2, 1]);
    expect(zero).toEqual([0, 0, zero[2], [1]]);
  });
});

describe("qué frases tocan", () => {
  const line = (id: string): Line => ({ id, lang: "pt", text: id, gloss: "", from: "lesson" });
  const at = (clarity: 0 | 1 | 2, wait: number): Spoken => { const x = nextSpoken(undefined, { clarity: 0, tries: 1, missed: [] }, day(0)); return [clarity, 0, x[2] + wait, []]; };
  it("lo que falló, lo nuevo y lo que vuelve, por ese orden", () => {
    const spoken = { vuelve: at(2, 0), fallo: at(1, 0), luego: at(2, 3) };
    expect(queueOf(["vuelve", "nueva", "fallo", "luego"].map(line), spoken, day(0)).map((x) => x.id)).toEqual(["fallo", "nueva", "vuelve"]);
  });
  it("un mal día no tapa lo nuevo, y si solo hay fallos salen todos", () => {
    const bad = Array.from({ length: 10 }, (_, i) => `f${i}`);
    const spoken = Object.fromEntries(bad.map((x) => [x, at(0, 0)]));
    expect(queueOf([...bad, "n1", "n2", "n3", "n4", "n5"].map(line), spoken, day(0)).filter((x) => x.id.startsWith("f"))).toHaveLength(BATCH / 2);
    expect(queueOf(bad.map(line), spoken, day(0))).toHaveLength(BATCH);
  });
  it("solo salen frases ya estudiadas, y con media lección, media unidad", () => {
    expect(linesFor(base, "pt")).toEqual([]);
    const half = linesFor({ ...base, half: ["genero:pt"] }, "pt");
    const whole = linesFor({ ...base, done: { genero: ["pt"] } }, "pt");
    expect(half.length).toBeGreaterThan(2);
    expect(whole.length).toBeGreaterThan(half.length);
    expect(linesFor({ ...base, done: { genero: ["pt"] } }, "it")).toEqual([]);
    expect(whole.every((x) => x.id.startsWith("genero.") && x.id.endsWith(":pt") && sayable(x.text))).toBe(true);
    expect(new Set(whole.map((x) => x.text)).size).toBe(whole.length);
  });
  it("también las de las tarjetas contestadas y las de los mazos propios", () => {
    const seen = (c: ReturnType<typeof newCard>) => grade(c, Rating.Good, day(0));
    const cards = [seen(newCard("phrase", "muy-bien-gracias-y-tu", "pt", day(0))), seen(newCard("word", "noche", "pt", day(0))), newCard("word", "leche", "pt", day(0)), seen(newCard("mine", "a/1", "pt", day(0))), seen(newCard("mine", "a/2", "pt", day(0)))];
    const s = { ...base, cards: Object.fromEntries(cards.map((c) => [c.id, c])), mine: [{ id: "a", name: "Mío", lang: "pt" as const, cards: [{ id: "1", front: "Tudo bem por aí?", back: "¿Todo bien?" }, { id: "2", front: "saudade", back: "añoranza" }] }] };
    expect(linesFor(s, "pt").map((x) => x.id).sort()).toEqual(["f:muy-bien-gracias-y-tu:pt", "m:a/1:pt", "w:noche:pt"]);
  });
  it("decirla se apunta sin tocar las tarjetas ni los aciertos", () => {
    const s0 = { ...base, done: { genero: ["pt" as const] } };
    const x = linesFor(s0, "pt")[0]!;
    const s = reduce(s0, { type: "spoke", lang: "pt", id: x.id, clarity: 2, tries: 1, missed: [], now: day(0) });
    expect(s.cards).toBe(s0.cards);
    expect(s.days[key(0)]!.pt).toEqual({ n: 0, ok: 0, fresh: 0, said: 1 });
    expect(countLines(linesFor(s, "pt"), s.spoken, day(0))).toMatchObject({ clear: 1, due: linesFor(s, "pt").length - 1 });
    expect(streak(s.days, day(0))).toBe(1);
  });
  it("viaja en la copia de seguridad, y las de antes se abren sin ella", () => {
    const s = reduce(base, { type: "spoke", lang: "pt", id: "x:pt", clarity: 1, tries: 2, missed: [0], now: day(0) });
    expect(parseBackup(JSON.stringify(s))!.spoken).toEqual(s.spoken);
    const { spoken: _a, settings, ...old } = base;
    const { marks: _b, ...was } = settings!;
    const back = parseBackup(JSON.stringify({ ...old, settings: was }))!;
    expect([back.spoken, back.settings!.marks]).toEqual([{}, true]);
  });
  it("ninguna es un trabalenguas", () => {
    for (const l of LANGS) for (const x of linesFor({ ...base, done: Object.fromEntries(UNITS.map((u) => [u.id, [...LANGS]])) }, l)) expect(wordsOf(x.text).length, x.text).toBeLessThanOrEqual(16);
  });
});

describe("la racha perdona", () => {
  const log = (...on: number[]) => Object.fromEntries(on.map((n) => [key(n), { pt: { n: 5, ok: 4, fresh: 0 } }]));
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  it("cada siete días se gana uno libre, y se gasta solo", () => {
    expect(streakOf(log(...range(0, 6)), day(6))).toEqual({ run: 7, longest: 7, rest: 1, used: 0 });
    expect(streakOf(log(...range(0, 6), 8), day(8))).toEqual({ run: 8, longest: 8, rest: 0, used: 1 });
    expect(streakOf(log(...range(0, 6)), day(8))).toMatchObject({ run: 7, rest: 0, used: 1 });
  });
  it("sin días libres, o con tres seguidos sin aparecer, se empieza de nuevo", () => {
    expect(streakOf(log(0, 1, 2, 4), day(4)).run).toBe(1);
    expect(streakOf(log(...range(0, 27)), day(27)).rest).toBe(3);
    expect(streakOf(log(...range(0, 27), 31), day(31))).toMatchObject({ run: 1, longest: 28, rest: 0 });
    expect(streakOf(log(...range(0, 6)), day(20)).run).toBe(0);
  });
});

describe("hitos", () => {
  it("salen de lo apuntado y ninguno empieza hecho", () => {
    const none = milestones(base, UNITS, day(0));
    expect(none.every((x) => x.now === 0 && x.goal > 0 && x.title.es && x.title.en)).toBe(true);
    const some = milestones({ ...base, done: { genero: ["pt", "it"] }, spoken: { a: [2, 1, 0, []], b: [1, 0, 0, []] } }, UNITS, day(0));
    expect(Object.fromEntries(some.map((x) => [x.id, x.now]))).toMatchObject({ primera: 1, dos: 2, frases: 1, a1: 1 });
  });
});
