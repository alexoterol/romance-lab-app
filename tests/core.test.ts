import { describe, expect, it } from "vitest";
import { bridges, bridgesById, library, UNITS, unitsById, VERBS, WORDS, wordsById, FALSE_FRIENDS } from "../src/content";
import { conjugate, withPronoun } from "../src/core/conjugate";
import { bridgeGame, friendGame, isRight, lesson, options, ratingFor, review, spread, whichGame } from "../src/core/exercises";
import { predict, reliability } from "../src/core/predict";
import { grade, newCard, Rating, recall, State } from "../src/core/srs";
import { countDue, dayKey, DEFAULTS, EMPTY, lessonCards, nextLesson, parseBackup, reduce, streak, type AppState, type Settings } from "../src/core/state";
import { check, split } from "../src/core/text";
import { LANGS } from "../src/core/types";

const st: Settings = { ...DEFAULTS, ui: "es", knows: ["es"], learning: ["pt", "it", "fr"], staggered: true, dailyNew: 8, ptVariant: "BR", autoplay: false };
const base: AppState = { ...EMPTY, settings: st };
const day = (n: number) => new Date(2026, 0, 1 + n, 10);
const seeded = () => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

describe("corrección de respuestas", () => {
  const night = wordsById.get("noche")!.forms;
  it("acepta la forma exacta sin mirar mayúsculas ni apóstrofos", () => {
    expect(check(" A Noite ", "pt", night)).toEqual({ kind: "exact" });
    expect(check("l’albero", "it", wordsById.get("árbol")!.forms)).toEqual({ kind: "exact" });
  });
  it("reconoce la respuesta en una lengua hermana, no como errata", () => {
    expect(check("la notte", "pt", night)).toEqual({ kind: "sister", lang: "it" });
    expect(check("notte", "pt", night)).toEqual({ kind: "sister", lang: "it" });
    expect(check("nuit", "it", night)).toEqual({ kind: "sister", lang: "fr" });
  });
  it("distingue tilde, artículo, errata y error", () => {
    const p = wordsById.get("problema")!.forms;
    expect(check("le probleme", "fr", p).kind).toBe("accent");
    expect(check("problema", "it", p).kind).toBe("article");
    expect(check("a leite", "pt", wordsById.get("leche")!.forms).kind).toBe("article");
    expect(check("la finesta", "it", wordsById.get("ventana")!.forms).kind).toBe("typo");
    expect(check("il cane", "it", night).kind).toBe("wrong");
    expect(check("", "it", night).kind).toBe("wrong");
    expect(check("oeil", "fr", wordsById.get("ojo")!.forms).kind).toBe("article");
  });
  it("la nota refleja la pega", () => {
    expect(ratingFor({ kind: "exact" })).toBe(Rating.Good);
    expect(ratingFor({ kind: "accent" })).toBe(Rating.Hard);
    expect(ratingFor({ kind: "sister", lang: "it" })).toBe(Rating.Again);
    expect(isRight({ kind: "sister", lang: "it" })).toBe(false);
  });
});

describe("repaso espaciado", () => {
  it("espacia los aciertos y acorta tras un fallo", () => {
    let c = newCard("word", "noche", "pt", day(0));
    const gaps: number[] = [];
    let now = day(0);
    for (let i = 0; i < 4; i++) {
      c = grade(c, Rating.Good, now);
      gaps.push((Date.parse(c.due) - now.getTime()) / 864e5);
      now = new Date(c.due);
    }
    expect(gaps[0]).toBeGreaterThanOrEqual(0.9);
    expect(gaps[3]).toBeGreaterThan(gaps[0]!);
    const miss = grade(c, Rating.Again, now);
    expect(miss.lapses).toBe(1);
    expect(miss.stability).toBeLessThan(c.stability);
  });
  it("sobrevive a guardarse como texto", () => {
    const c = grade(newCard("word", "noche", "pt", day(0)), Rating.Good, day(0));
    const back = JSON.parse(JSON.stringify(c));
    expect(grade(back, Rating.Good, day(3)).reps).toBe(2);
    expect(recall(back, day(1))).toBeGreaterThan(recall(back, day(30)));
  });
  it("olvidar una lengua no toca las otras", () => {
    const s = reduce({ ...base, cards: { a: { ...newCard("word", "noche", "pt"), id: "a" }, b: { ...newCard("word", "noche", "it"), id: "b" } } }, { type: "answer", lang: "pt", ok: false, cardId: "a", rating: Rating.Again });
    expect(s.cards.a!.reps).toBe(1);
    expect(s.cards.b!.state).toBe(State.New);
  });
});

describe("plan de estudio", () => {
  it("quien estrena la app siempre tiene una lección", () => {
    for (const lang of LANGS) {
      const s = { ...base, settings: { ...st, learning: [lang] } };
      expect(nextLesson(s, UNITS)).toMatchObject({ lang, unit: { id: "genero" } });
    }
  });
  it("escalona: la segunda lengua empieza dos unidades después, y se recorre todo", () => {
    let s = base;
    const seq: string[] = [];
    for (let n = nextLesson(s, UNITS); n; n = nextLesson(s, UNITS)) {
      seq.push(`${n.lang}${n.unit.n}`);
      s = reduce(s, { type: "finishLesson", unit: n.unit.id, lang: n.lang });
    }
    expect(seq.slice(0, 7)).toEqual(["pt1", "pt2", "it1", "pt3", "it2", "pt4", "it3"].map((x, i) => seq[i] ?? x));
    expect(seq.indexOf("it1")).toBeGreaterThan(seq.indexOf("pt2"));
    expect(seq.indexOf("fr1")).toBeGreaterThan(seq.indexOf("it2"));
    expect(new Set(seq).size).toBe(UNITS.length * 3);
  });
  it("sin escalonar, alterna las lenguas unidad a unidad", () => {
    let s: AppState = { ...base, settings: { ...st, staggered: false } };
    const seq: string[] = [];
    for (let i = 0; i < 4; i++) {
      const n = nextLesson(s, UNITS)!;
      seq.push(`${n.lang}${n.unit.n}`);
      s = reduce(s, { type: "finishLesson", unit: n.unit.id, lang: n.lang });
    }
    expect(seq).toEqual(["pt1", "it1", "fr1", "pt2"]);
  });
  it("respeta el cupo de nuevas y separa las hermanas", () => {
    const cards = Object.fromEntries((["pt", "it", "fr"] as const).flatMap((l) => lessonCards(unitsById.get("genero")!, l, wordsById)).map((c) => [c.id, c]));
    const s: AppState = { ...base, cards };
    expect(countDue(s).fresh).toBe(8);
    expect(review(s, library).filter((x) => x.kind === "choose" || x.kind === "cloze").length).toBe(8);
    const order = spread(Object.values(cards), (c) => c.ref);
    expect(order).toHaveLength(Object.keys(cards).length);
    for (let i = 1; i < 20; i++) expect(order[i]!.ref).not.toBe(order[i - 1]!.ref);
  });
  it("cuenta la racha por fecha local y perdona el día en curso", () => {
    const log = { pt: { n: 5, ok: 4, fresh: 0 } };
    const days = { [dayKey(day(0))]: log, [dayKey(day(1))]: log, [dayKey(day(2))]: log };
    expect(streak(days, day(2))).toBe(3);
    expect(streak(days, day(3))).toBe(3);
    expect(streak(days, day(4))).toBe(0);
  });
  it("anota qué lengua se cuela", () => {
    const s = reduce(base, { type: "answer", lang: "pt", ok: false, mixup: "it" });
    expect(s.mixups).toEqual({ "pt>it": 1 });
  });
});

describe("ganchos propios", () => {
  it("se guardan recortados y se borran al vaciarlos", () => {
    const a = reduce(base, { type: "note", word: "casa", text: "  mi mansión " });
    expect(a.notes).toEqual({ casa: "mi mansión" });
    expect(reduce(a, { type: "note", word: "casa", text: " " }).notes).toEqual({});
  });
  it("una copia antigua sin ganchos se abre igual", () => {
    const { notes: _, ...old } = base;
    expect(parseBackup(JSON.stringify(old))?.notes).toEqual({});
  });
});

describe("ejercicios", () => {
  it("la lección abre con el acertijo de su lengua, también en español", () => {
    for (const u of UNITS) {
      const first = lesson(u, "it", wordsById, WORDS, st, seeded())[0]!;
      expect(first.kind).toBe("riddle");
      if (first.kind === "riddle") { expect(first.riddle.lang).toBe("it"); expect(first.options).toContain(first.answer); }
      const es = lesson(u, "es", wordsById, WORDS, { ...st, knows: [], learning: ["es"] }, seeded())[0]!;
      expect(es.kind === "riddle" && es.riddle.lang).toBe("es");
    }
  });
  it("cada lección se puede armar en las cuatro lenguas y siempre contiene la respuesta", () => {
    for (const u of UNITS) for (const lang of LANGS) {
      const steps = lesson(u, lang, wordsById, WORDS, { ...st, knows: lang === "es" ? [] : ["es"], learning: [lang] }, seeded());
      expect(steps.length, u.id).toBeGreaterThan(10);
      for (const s of steps) {
        if (s.kind === "choose") { expect(s.options).toContain(s.answer); expect(new Set(s.options).size).toBe(4); }
        if (s.kind === "cloze") expect(s.options).toContain(s.drill.answer);
      }
    }
  });
  it("las opciones incluyen una hermana y el artículo cambiado", () => {
    const w = wordsById.get("noche")!;
    const o = options(w, "pt", WORDS, st, seeded());
    expect(o).toEqual(expect.arrayContaining(["a noite", "o noite"]));
    expect(o.filter((x) => x === "la notte" || x === "la nuit")).toHaveLength(1);
  });
  it("los juegos nunca salen vacíos ni con respuestas repetidas", () => {
    expect(whichGame(WORDS, st).length).toBe(12);
    for (const x of friendGame(FALSE_FRIENDS, st)) if (x.kind === "friend") expect(new Set(x.options.map((o) => o.es)).size).toBe(3);
    for (const b of bridges) {
      const g = bridgeGame(b, wordsById, st);
      expect(g.length, b.id).toBeGreaterThan(2);
      for (const x of g) if (x.kind === "bridge") expect(x.options.filter((o) => o === x.answer)).toHaveLength(1);
    }
  });
});

describe("puentes", () => {
  it("resalta el segmento", () => {
    const b = bridgesById.get("ct")!;
    const w = wordsById.get("noche")!;
    expect(LANGS.map((l) => split(w.forms[l].bare, b.mark[l]))).toEqual([["no", "ch", "e"], ["no", "it", "e"], ["no", "tt", "e"], ["nu", "it", ""]]);
  });
  it("predice palabras que no están en el diccionario", () => {
    expect(predict("identificación", "es", bridges)!.forms).toMatchObject({ pt: "identificação", it: "identificazione" });
    expect(predict("acción", "es", bridges)!.forms).toMatchObject({ pt: "ação", it: "azione", fr: "action" });
    expect(predict("actividad", "es", bridges)!.forms).toMatchObject({ pt: "atividade", it: "attività" });
    expect(predict("económico", "es", bridges)!.forms).toMatchObject({ pt: "econômico", it: "economico", fr: "economique" });
    expect(predict("rápidamente", "es", bridges)!.forms.fr).toBe("rapidement");
    expect(predict("victoria", "es", bridges)!.forms.fr).toBe("victoire");
    expect(predict("importantissimo", "it", bridges)).toBeNull();
    expect(predict("sol", "es", bridges)).toBeNull();
  });
  it("la fiabilidad sale de contar, y es razonable", () => {
    let hits = 0, of = 0;
    for (const b of bridges.filter((x) => x.kind === "ending")) {
      const r = reliability(b, WORDS, bridges);
      for (const l of ["pt", "it", "fr"] as const) { hits += r[l].hits; of += r[l].of; }
    }
    expect(hits / of).toBeGreaterThan(0.7);
  });
});

describe("conjugador", () => {
  const v = (id: string) => VERBS.find((x) => x.id === id)!;
  it("acierta casos difíciles", () => {
    expect(conjugate("es", v("jugar").es).past[0]).toBe("jugué");
    expect(conjugate("es", v("dormir").es).subj[3]).toBe("durmamos");
    expect(conjugate("pt", v("hacer").pt).subj[0]).toBe("faça");
    expect(conjugate("pt", v("empezar").pt).past[0]).toBe("comecei");
    expect(conjugate("it", v("pagar").it).fut[0]).toBe("pagherò");
    expect(conjugate("it", v("comer").it).pres[1]).toBe("mangi");
    expect(conjugate("fr", v("comer").fr).impf[0]).toBe("mangeais");
    expect(conjugate("fr", v("empezar").fr).pres[3]).toBe("commençons");
    expect(conjugate("fr", v("ir").fr).past[3]).toBe("sommes allés");
  });
  it("elide el pronombre francés", () => {
    expect(withPronoun("fr", 0, "ai mangé")).toBe("j'ai mangé");
    expect(withPronoun("fr", 0, "parle")).toBe("je parle");
  });
  it("no deja huecos", () => {
    for (const x of VERBS) for (const l of LANGS) for (const f of Object.values(conjugate(l, x[l])).flat()) expect(f, `${x.id} ${l}`).toMatch(/^[\p{L}' ]+$/u);
  });
});

describe("copia de seguridad", () => {
  it("recupera lo guardado y rechaza lo que no entiende", () => {
    const s = reduce(base, { type: "addCards", cards: lessonCards(UNITS[0]!, "pt", wordsById) });
    expect(parseBackup(JSON.stringify(s))).toEqual(s);
    for (const bad of ["", "{}", "[]", "null", '{"v":1}', '{"v":2,"cards":{"x":{"id":"x","lang":"de","due":"hoy"}}}']) expect(parseBackup(bad)).toBeNull();
  });
});
