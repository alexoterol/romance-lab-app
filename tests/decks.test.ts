import { describe, expect, it } from "vitest";
import { OWN, PHRASES, WORDS } from "../src/content/generated";
import { FIRST, SITUATIONS, THEMES } from "../src/content/deckList";
import { decksFor, itemsFor, itemsOfMine } from "../src/content/decks";
import { parseAnki, toAnki, toLines } from "../src/core/anki";
import { alternate, answerFlip, buildDeck, countDeck, flipsFor, outlook, SITTING, type Flip } from "../src/core/decks";
import { grade, isSolid, newCard, packCard, preview, Rating, State, unpackCard, type Grade } from "../src/core/srs";
import { countDue, deckDue, DEFAULTS, EMPTY, lessonCards, parseBackup, reduce, type AppState, type Settings } from "../src/core/state";
import { backup, diff, open } from "../src/core/storage";
import { LANGS } from "../src/core/types";
import { UNITS, wordsById } from "../src/content";

const st: Settings = { ...DEFAULTS, learning: ["pt", "it"] };
const base: AppState = { ...EMPTY, settings: st };
const day = (n: number) => new Date(2026, 0, 1 + n, 10);
const pt = itemsFor("pt", st, "es");
const some = pt.filter((x) => x.theme === "comida").slice(0, 30);

/** Una sesión entera, con la nota que diga `rate`. */
function sit(s: AppState, items: typeof pt, dirs: ("read" | "recall")[], n: number, now: Date, rate: (f: Flip) => Grade = () => Rating.Good) {
  let queue = buildDeck(items, s.cards, dirs, n, now);
  const shown: string[] = [];
  for (let i = 0; queue.length; i++) {
    if (i > 2000) throw new Error("La sesión no termina");
    const head = queue[0]!;
    shown.push(head.card.id);
    const r = answerFlip(queue, rate(head));
    if (r.grade) s = reduce(s, { type: "answer", lang: head.item.lang, ok: r.grade !== Rating.Again, cardId: head.card.id, card: head.card, rating: r.grade, now });
    queue = r.queue;
  }
  return { s, shown };
}

describe("mazos: contenido", () => {
  it("cada tema y cada situación tienen su mazo, y ninguno está vacío", () => {
    expect(new Set(WORDS.map((w) => w.theme))).toEqual(new Set(THEMES.map((d) => d.id)));
    expect(new Set(PHRASES.map((x) => x.deck))).toEqual(new Set(SITUATIONS.map((d) => d.id)));
    for (const l of LANGS) for (const d of decksFor(l, itemsFor(l, st, "es"), [], [], {})) expect(d.items.length, `${l} ${d.id}`).toBeGreaterThan(5);
  });
  it("toda tarjeta tiene dos caras distintas de vacío, y una frase o más de ejemplo si es palabra", () => {
    for (const l of LANGS) for (const ui of ["es", "en"] as const) {
      const items = itemsFor(l, { knows: l === "es" ? [] : ["es"], ptVariant: "BR" }, ui);
      expect(new Set(items.map((x) => `${x.kind}:${x.ref}`)).size).toBe(items.length);
      for (const x of items) {
        expect(x.target.trim(), x.ref).toBeTruthy();
        expect(x.gloss.trim(), `${l} ${x.ref}`).toBeTruthy();
        if (x.kind !== "phrase" && x.theme !== "cultas") expect(x.example?.target, `${l} ${x.ref}`).toBeTruthy();
      }
    }
  });
  it("el reverso va en la lengua que ya se habla, y si no hay, en la de la app", () => {
    const one = (l: "pt" | "es" | "it", knows: ("es" | "pt")[], ui: "es" | "en") => itemsFor(l, { knows, ptVariant: "BR" }, ui).find((x) => x.ref === "noche")!;
    expect(one("pt", ["es"], "es")).toMatchObject({ target: "a noite", gloss: "la noche" });
    expect(one("it", ["pt"], "es").gloss).toBe("a noite");
    expect(one("pt", [], "en").gloss).toBe(wordsById.get("noche")!.en);
    expect(one("es", [], "es").gloss).toBe(wordsById.get("noche")!.en);
  });
  it("los mazos de nivel alternan los temas", () => {
    expect(FIRST.filter((id) => !wordsById.has(id))).toEqual([]);
    expect(new Set(FIRST).size).toBe(FIRST.length);
    const b1 = decksFor("pt", pt, [], [], {}).find((d) => d.id === "B1")!.items.slice(0, 12);
    for (let i = 1; i < b1.length; i++) expect(b1[i]!.theme).not.toBe(b1[i - 1]!.theme);
    expect(decksFor("pt", pt, [], [], {}).find((d) => d.id === "A1")!.items.slice(0, 3).map((x) => x.target)).toEqual(["oi", "obrigado", "ser"]);
    expect(alternate(some)).toHaveLength(some.length);
  });
  it("una palabra propia que ya está en el léxico solo se repite si le añade otro uso", () => {
    for (const o of OWN) for (const w of WORDS) if (w.forms[o.lang].full === o.w) expect(o.gloss.es, `${o.lang} ${o.w}`).not.toBe(w.forms.es.bare);
  });
});

describe("mazos: sesión", () => {
  it("lo nuevo se acierta dos veces antes de ir al calendario", () => {
    const { s, shown } = sit(base, some, ["read"], 10, day(0));
    expect(Object.keys(s.cards)).toHaveLength(10);
    expect(shown).toHaveLength(20);
    for (const c of Object.values(s.cards)) { expect(c.state).toBe(State.Review); expect(Date.parse(c.due)).toBeGreaterThan(day(0).getTime()); }
    expect(s.days["2026-01-01"]!.pt).toMatchObject({ n: 10, deck: 10, fresh: 0 });
  });
  it("«Fácil» la despacha a la primera, y un fallo la devuelve hasta que sale", () => {
    expect(sit(base, some, ["read"], 5, day(0), () => Rating.Easy).shown).toHaveLength(5);
    let miss = 2;
    const { s, shown } = sit(base, some.slice(0, 1), ["read"], 1, day(0), () => (miss-- > 0 ? Rating.Again : Rating.Good));
    expect(shown).toHaveLength(4);
    expect(Object.values(s.cards)[0]!.lapses).toBe(0);
  });
  it("lo fallado en un repaso se anota una sola vez y vuelve en la misma sesión", () => {
    const a = sit(base, some, ["read"], 10, day(0)).s;
    const later = day(40);
    const seen = new Map<string, number>();
    const { s, shown } = sit(a, some, ["read"], 0, later, (f) => { const n = (seen.get(f.card.id) ?? 0) + 1; seen.set(f.card.id, n); return n === 1 ? Rating.Again : Rating.Good; });
    expect(shown).toHaveLength(20);
    for (const c of Object.values(s.cards)) expect(c.lapses).toBe(1);
    expect(countDeck(some, s.cards, ["read"], later).due).toBe(0);
  });
  it("las dos caras nunca salen el mismo día, y decir espera a que entender aguante", () => {
    let s = base;
    const seenOn = new Map<string, Set<string>>();
    let recallFirst = Infinity;
    for (let d = 0; d < 40; d++) {
      const r = sit(s, some, ["read", "recall"], 5, day(d));
      s = r.s;
      const refs = new Set(r.shown);
      for (const id of refs) { if (!id.startsWith("r:")) { recallFirst = Math.min(recallFirst, d); expect(refs.has(`r:${id}`)).toBe(false); } }
      seenOn.set(String(d), refs);
    }
    expect(recallFirst).toBeGreaterThan(0);
    expect(recallFirst).toBeLessThan(15);
    expect(Object.values(s.cards).filter((c) => !c.dir).length).toBeGreaterThan(20);
  });
  it("con la deuda alta no se estrena nada", () => {
    let s = base;
    const many = pt.slice(0, SITTING + 20);
    for (const x of many) s = reduce(s, { type: "answer", lang: "pt", ok: true, cardId: `r:w:${x.ref}:pt`, card: newCard("word", x.ref, "pt", day(0), "read"), rating: Rating.Good, now: day(0) });
    const q = buildDeck(pt, s.cards, ["read"], 10, day(60));
    expect(q).toHaveLength(SITTING);
    expect(q.some((f) => f.learning)).toBe(false);
  });
  it("los botones anuncian lo que después pasa", () => {
    const s = sit(base, some, ["read"], 5, day(0)).s;
    const now = day(30);
    const f = buildDeck(some, s.cards, ["read"], 0, now)[0]!;
    const o = outlook(f, now, 0.9);
    expect(o[Rating.Again]).toBeNull();
    for (const g of [Rating.Hard, Rating.Good, Rating.Easy] as const) expect(Math.max(1, Math.round((Date.parse(grade(f.card, g, now).due) - now.getTime()) / 864e5))).toBe(o[g]);
    expect(o[Rating.Easy]!).toBeGreaterThan(o[Rating.Hard]!);
  });
  it("pedir más memoria acorta las esperas", () => {
    const c = Object.values(sit(base, some, ["read"], 1, day(0)).s.cards)[0]!;
    const g = (r: number) => preview(c, day(30), r)[Rating.Good];
    expect(g(0.95)).toBeLessThan(g(0.9));
    expect(g(0.9)).toBeLessThan(g(0.85));
  });
  it("un año a diez nuevas al día no se desboca", () => {
    let s = base;
    let worst = 0;
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const items = pt.slice(0, 900);
    for (let d = 0; d < 365; d += 1) {
      const r = sit(s, items, ["read"], 10, day(d), (f) => (f.learning || f.missed || rnd() < 0.9 ? Rating.Good : Rating.Again));
      s = r.s;
      worst = Math.max(worst, r.shown.length);
    }
    expect(Object.keys(s.cards)).toHaveLength(900);
    expect(worst).toBeLessThan(120);
    expect(Object.values(s.cards).filter(isSolid).length / 900).toBeGreaterThan(0.8);
  });
});

describe("mazos y lecciones comparten progreso sin contarse dos veces", () => {
  it("la palabra que se dice en un mazo es la misma tarjeta de la lección", () => {
    const s = sit(base, some, ["recall"], 3, day(0)).s;
    const later = day(60);
    expect(countDue(s, later).review).toBe(3);
    expect(deckDue(s, later)).toHaveLength(0);
  });
  it("lo de entender y las frases van a «Mazos», y se pueden repasar juntas", () => {
    const phrases = pt.filter((x) => x.kind === "phrase").slice(0, 4);
    let s = sit(base, some, ["read"], 3, day(0)).s;
    s = sit(s, phrases, ["read", "recall"], 4, day(0)).s;
    const later = day(60);
    expect(countDue(s, later).review).toBe(0);
    expect(deckDue(s, later)).toHaveLength(7);
    expect(flipsFor(deckDue(s, later), pt)).toHaveLength(7);
  });
  it("deshacer devuelve la tarjeta a como estaba", () => {
    const s = sit(base, some, ["read"], 1, day(0)).s;
    const id = Object.keys(s.cards)[0]!;
    const after = reduce(s, { type: "answer", lang: "pt", ok: false, cardId: id, rating: Rating.Again, now: day(9) });
    expect(reduce(after, { type: "undo", cards: s.cards, days: s.days })).toEqual(s);
  });
});

describe("mazos propios", () => {
  const deck = { id: "m1", name: "Del viaje", lang: "it" as const, cards: [{ id: "0", front: "boh", back: "ni idea" }, { id: "1", front: "magari", back: "ojalá", example: "Magari!" }] };
  it("se estudian, se corrigen y al borrarlos se llevan sus tarjetas", () => {
    let s = reduce(base, { type: "deck", deck });
    s = sit(s, itemsOfMine(deck), ["read"], 5, day(0)).s;
    expect(Object.keys(s.cards)).toEqual(expect.arrayContaining(["r:m:m1/0:it", "r:m:m1/1:it"]));
    s = reduce(s, { type: "deck", deck: { ...deck, cards: deck.cards.slice(1) } });
    expect(Object.keys(s.cards)).toEqual(["r:m:m1/1:it"]);
    s = reduce(s, { type: "dropDeck", id: "m1" });
    expect(s.mine).toEqual([]);
    expect(s.cards).toEqual({});
  });
});

describe("intercambio con Anki", () => {
  it("lee un export con cabeceras, etiquetas y HTML", () => {
    const raw = '#separator:tab\n#html:true\n#guid column:1\n#notetype column:2\n#deck column:3\n#tags column:6\nabc\tBasic\tItaliano\t<b>la notte</b> [sound:n.mp3]\tla noche&nbsp;\ttema::tiempo\nabd\tBasic\tItaliano\t"il ""ponte"""\t"el puente<br>(de piedra)"\t\n';
    expect(parseAnki(raw)).toEqual({ skipped: 0, notes: [{ front: "la notte", back: "la noche" }, { front: 'il "ponte"', back: "el puente\n(de piedra)" }] });
  });
  it("lee CSV, líneas con igual y archivos de Windows", () => {
    expect(parseAnki("bonjour;hola;Bonjour!\r\nmerci;gracias\r\n").notes).toEqual([{ front: "bonjour", back: "hola", example: "Bonjour!" }, { front: "merci", back: "gracias" }]);
    expect(parseAnki("bom dia = buenos días\n\na chuva = la lluvia, el agua").notes).toEqual([{ front: "bom dia", back: "buenos días" }, { front: "a chuva", back: "la lluvia, el agua" }]);
    expect(parseAnki("\uFEFFuno,one\nuno,one\ndos,\n")).toEqual({ skipped: 2, notes: [{ front: "uno", back: "one" }] });
    expect(parseAnki("")).toEqual({ notes: [], skipped: 0 });
  });
  it("lo que sale vuelve a entrar igual", () => {
    const notes = [{ front: 'dire "ciao"', back: "a = b\nen dos líneas", example: "Uno, due; tre." }, { front: "l'uomo", back: "el hombre" }];
    // En Anki el ejemplo va debajo del significado: la nota básica solo tiene dos campos.
    expect(parseAnki(toAnki("Prueba", notes, "romanica it")).notes).toEqual(notes.map(({ example, ...n }) => ({ ...n, back: example ? `${n.back}\n${example}` : n.back })));
    expect(parseAnki(toLines(notes)).notes).toEqual(notes);
    for (const l of LANGS) {
      const all = itemsFor(l, st, "es").map((x) => ({ front: x.target, back: x.gloss }));
      const unique = all.filter((x, i) => all.findIndex((y) => y.front === x.front && y.back === x.back) === i);
      expect(parseAnki(toAnki("Todo", all, "x")).notes).toEqual(unique);
    }
  });
});

describe("guardado", () => {
  const disk = () => { const m = new Map<string, string>(); return { m, write: (d: ReturnType<typeof diff>) => { for (const [k, v] of d.set) m.set(k, v); for (const k of d.remove) m.delete(k); }, read: async (ks: string[]) => Object.fromEntries(ks.map((k) => [k, m.get(k) ?? null])) }; };
  const round = (s: AppState) => ({ ...s, cards: Object.fromEntries(Object.entries(s.cards).map(([id, c]) => [id, unpackCard(id, packCard(c))])) });
  const full = () => {
    let s = reduce(base, { type: "deck", deck: { id: "m1", name: "Mío", lang: "it", cards: [{ id: "0", front: "boh", back: "ni idea" }] } });
    s = reduce(s, { type: "addCards", cards: lessonCards(UNITS[0]!, "pt", wordsById, day(0)) });
    return sit(s, pt, ["read"], 200, day(0)).s;
  };
  it("se abre igual que se cerró, y cada respuesta toca pocos cajones", async () => {
    const d = disk();
    let s = full();
    d.write(diff(null, s));
    expect((await open(d.read))!.state).toEqual(round(s));
    const id = Object.keys(s.cards).find((k) => k.startsWith("r:"))!;
    const n = reduce(s, { type: "answer", lang: "pt", ok: true, cardId: id, rating: Rating.Good, now: day(5) });
    const step = diff(s, n);
    expect(step.set.length).toBe(2);
    d.write(step);
    s = reduce(n, { type: "dropDeck", id: "m1" });
    d.write(diff(n, s));
    expect((await open(d.read))!.state).toEqual(round(s));
    expect([...d.m.keys()].some((k) => k.includes(":d:"))).toBe(false);
  });
  it("un mazo enorme se reparte, se vuelve a juntar y no deja restos al encoger", async () => {
    const d = disk();
    const big = { id: "a1", name: "Grande", lang: "it" as const, cards: Array.from({ length: 12000 }, (_, i) => ({ id: i.toString(36), front: `parola ${i}`, back: "è così ".repeat(20), audio: "x.mp3" })) };
    const s = reduce(base, { type: "import", decks: [big], cards: [] });
    d.write(diff(null, s));
    const rows = () => [...d.m].filter(([k]) => k.includes(":d:a1"));
    expect(rows().length).toBeGreaterThan(3);
    for (const [, v] of rows()) expect(Buffer.byteLength(v)).toBeLessThan(1_500_000);
    expect((await open(d.read))!.state.mine).toEqual([big]);
    const less = reduce(s, { type: "deck", deck: { ...big, cards: big.cards.slice(0, 5) } });
    d.write(diff(s, less));
    expect(rows()).toHaveLength(2);
    expect((await open(d.read))!.state.mine[0]!.cards).toHaveLength(5);
    // Así lo guardaba la 0.4.
    d.m.set("romanica:v2:d:a1", JSON.stringify({ ...big, cards: big.cards.slice(0, 2) }));
    expect((await open(d.read))!.state.mine[0]!.cards).toHaveLength(2);
  });
  it("abre lo que guardó la 0.3 en una sola clave", async () => {
    const { mine: _m, ...rest } = reduce(base, { type: "addCards", cards: lessonCards(UNITS[0]!, "pt", wordsById, day(0)) });
    const { deckNew: _a, deckDir: _b, deckEar: _c, retention: _d, ...settings } = rest.settings!;
    const old = { ...rest, settings };
    const got = await open(async () => ({ "romanica:v2": JSON.stringify(old) }));
    expect(got!.old).toBe(true);
    expect(got!.state.cards).toEqual(old.cards);
    expect(got!.state.settings).toMatchObject({ deckNew: 10, retention: 0.9 });
  });
  it("un cajón roto no tira los demás", async () => {
    const d = disk();
    const s = full();
    d.write(diff(null, s));
    d.m.set("romanica:v2:c3", "{roto");
    const got = (await open(d.read))!.state;
    expect(Object.keys(got.cards).length).toBeGreaterThan(Object.keys(s.cards).length * 0.9);
  });
  it("con todas las tarjetas posibles, ninguna fila se acerca al límite de Android", () => {
    let cards: AppState["cards"] = {};
    for (const l of LANGS) for (const x of itemsFor(l, st, "es")) for (const dir of ["read", "recall"] as const) {
      const c = grade(newCard(x.kind, x.ref, l, day(0), dir), Rating.Good, day(0));
      cards[c.id] = c;
    }
    const { set } = diff(null, { ...base, cards });
    expect(Object.keys(cards).length).toBeGreaterThan(18000);
    expect(Math.max(...set.map(([, v]) => v.length))).toBeLessThan(200_000);
    expect(set.reduce((a, [, v]) => a + v.length, 0)).toBeLessThan(3_000_000);
    cards = {};
  });
  it("la copia compacta se recupera, y una rota se rechaza", () => {
    const s = full();
    expect(parseBackup(backup(s))).toEqual(round(s));
    expect(parseBackup('{"v":2,"cards":{"r:w:noche:pt":[1,2]}}')).toBeNull();
    // Un campo vacío no puede costar la tarjeta entera.
    const { scheduled: _, ...partial } = newCard("word", "noche", "pt", day(0));
    expect(unpackCard("w:noche:pt", JSON.parse(JSON.stringify(packCard(partial as ReturnType<typeof newCard>))))).toMatchObject({ ref: "noche", scheduled: 0 });
    expect(unpackCard("g:genero.d1", packCard(newCard("drill", "genero.d1", "it", day(0))))).toMatchObject({ kind: "drill", ref: "genero.d1", lang: "it" });
  });
});
