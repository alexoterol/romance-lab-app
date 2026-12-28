import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guessTongue } from "../src/content/detect";
import { convert, guessLang, guessRoles, mediaFile, openPackage, piece, readMedia, type ImportOptions, type Package } from "../src/core/apkg";
import { clean } from "../src/core/anki";
import { State } from "../src/core/srs";
import { deckDue, DEFAULTS, EMPTY, reduce } from "../src/core/state";
import type { Source } from "../src/core/zip";
import type { Lang } from "../src/core/types";

/** Los paquetes salieron de la librería oficial de Anki; `generado.apkg`, de genanki. */
function source(b: Uint8Array): Source & { bytes: number } {
  const s = { size: b.length, bytes: 0, read: async (at: number, n: number) => { s.bytes += n; return b.slice(at, at + n); } };
  return s;
}
const file = (name: string) => source(new Uint8Array(readFileSync(`tests/anki/${name}`)));
const names = (p: Package) => [...new Set(p.notes.flatMap((n) => n.cards.map((c) => p.decks.get(c.deck)!.join("::"))))].sort();
function options(p: Package, lang: Lang, more: Partial<ImportOptions> = {}): ImportOptions {
  const roles = new Map([...p.types.values()].filter((t) => p.notes.some((n) => n.type === t.id)).map((t) => [t.id, guessRoles(t, p.notes.filter((n) => n.type === t.id), lang, guessTongue)]));
  return { lang, roles, split: true, name: "Todo", audio: true, images: true, progress: true, ...more };
}

describe("paquetes de Anki", () => {
  it.each(["nuevo.apkg", "antiguo.apkg", "coleccion.colpkg"])("abre %s y encuentra lo mismo", async (f) => {
    const p = await openPackage(file(f));
    expect(p.notes).toHaveLength(17);
    expect(names(p)).toEqual(["Italiano::Frecuencia", "Italiano::Huecos", "Italiano::Unità 1", "Italiano::Unità 2"]);
    expect([...p.media.keys()].sort()).toEqual(["it 0.wav", "it 1.wav", "it 2.wav", "it 3.wav", "it 4.wav", "it 5.wav", "it 6.wav", "it 7.wav", "perro é.png"]);
    expect(p.studied).toBe(3);
    const freq = [...p.types.values()].find((t) => t.name === "Frecuencia")!;
    expect(freq.fields).toEqual(["Rank", "Word", "IPA", "Audio", "Meaning", "Sentence", "SentenceMeaning", "SentenceAudio", "Notes"]);
    expect(freq.templates).toHaveLength(2);
  });
  it("los audios salen enteros, estén comprimidos o no", async () => {
    const a = file("nuevo.apkg");
    const b = file("antiguo.apkg");
    const x = await readMedia(a, (await openPackage(a)).media.get("it 3.wav")!);
    const y = await readMedia(b, (await openPackage(b)).media.get("it 3.wav")!);
    expect(new TextDecoder().decode(x.subarray(0, 4))).toBe("RIFF");
    expect(x).toHaveLength(3244);
    expect(Buffer.from(x).equals(Buffer.from(y))).toBe(true);
  });
  it("adivina la lengua y qué campo es cada cosa", async () => {
    const p = await openPackage(file("nuevo.apkg"));
    expect(guessLang(p, guessTongue, ["pt", "it"], ["es"])).toBe("it");
    expect(guessLang(p, guessTongue, ["pt"], ["es"])).toBe("it");
    const by = (name: string) => { const t = [...p.types.values()].find((x) => x.name === name)!; const r = guessRoles(t, p.notes.filter((n) => n.type === t.id), "it", guessTongue); return Object.fromEntries(Object.entries(r).map(([k, i]) => [k, t.fields[i as number]])); };
    expect(by("Basic (and reversed card)")).toEqual({ front: "Front", back: "Back", audio: "Front", image: "Back" });
    expect(by("Frecuencia")).toEqual({ front: "Word", back: "Meaning", example: "Sentence", exampleBack: "SentenceMeaning", audio: "Audio", exampleAudio: "SentenceAudio" });
    expect(by("Cloze").front).toBe("Text");
  });
  it("no confunde el significado con la categoría gramatical, y acierta con la pregunta al revés", () => {
    const rows = [["1", "le chien", "noun", "the dog", "Le chien dort.", "The dog is sleeping."], ["2", "manger", "verb", "to eat, to have a meal", "Je veux manger une pizza.", "I want to eat a pizza."], ["3", "la fenêtre", "noun", "the window", "Ouvre la fenêtre.", "Open the window."], ["4", "boire", "verb", "to drink", "Je ne bois pas de café.", "I don't drink coffee."], ["5", "le livre", "noun", "the book", "Ce livre est intéressant.", "This book is interesting."]];
    const type = { id: 1, name: "x", cloze: false, fields: ["Rank", "French", "POS", "English", "Example", "ExampleEn"], templates: [{ q: "{{English}}", a: "{{FrontSide}}{{French}} {{POS}} {{Rank}} {{Example}} {{ExampleEn}}" }] };
    const notes = rows.map((fields, i) => ({ guid: String(i), type: 1, fields, cards: [] }));
    expect(guessRoles(type, notes, "fr", guessTongue)).toEqual({ front: 1, back: 3, example: 4, exampleBack: 5 });
  });
  it("convierte notas, huecos, audios e imágenes", async () => {
    const p = await openPackage(file("nuevo.apkg"));
    const r = convert(p, options(p, "it", { progress: false }));
    expect(r.skipped).toBe(0);
    expect(r.decks.map((d) => [d.name, d.cards.length]).sort()).toEqual([["Italiano / Frecuencia", 8], ["Italiano / Huecos", 2], ["Italiano / Unità 1", 4], ["Italiano / Unità 2", 4]]);
    const deck = (n: string) => r.decks.find((d) => d.name.endsWith(n))!;
    expect(deck("Unità 1").cards[0]).toMatchObject({ front: "il cane", back: "el perro", audio: mediaFile("it 0.wav"), image: mediaFile("perro é.png") });
    expect(deck("Unità 1").cards[2]!.back).toBe("comer\n(verbo)");
    expect(deck("Frecuencia").cards[1]).toMatchObject({ front: "la finestra", back: "la ventana", example: "Apri la finestra, per favore.", exampleBack: "Abre la ventana, por favor.", audio: mediaFile("it 1.wav"), exampleAudio: mediaFile("it 6.wav") });
    expect(deck("Huecos").cards.map(({ id: _, ...c }) => c)).toEqual([
      { front: "Io [essere] stanco e tu hai fame.", back: "sono", one: true, example: "Io sono stanco e tu hai fame.", exampleBack: "Yo estoy cansado y tú tienes hambre." },
      { front: "Io sono stanco e tu […] fame.", back: "hai", one: true, example: "Io sono stanco e tu hai fame.", exampleBack: "Yo estoy cansado y tú tienes hambre." },
    ]);
    for (const f of r.files) { expect(p.media.has(f.name)).toBe(true); expect(f.file).toMatch(/^[a-z0-9]+\.(wav|png)$/); }
    expect(convert(p, options(p, "it", { audio: false, images: false })).files).toEqual([]);
  });
  it("trae el progreso, y lo suspendido se queda fuera", async () => {
    const p = await openPackage(file("antiguo.apkg"));
    const now = new Date();
    const r = convert(p, options(p, "it"), now);
    expect(r.suspended).toBe(1);
    expect(r.cards).toHaveLength(3);
    const card = (front: string) => { const c = r.decks.flatMap((d) => d.cards).find((x) => x.front === front)!; return r.cards.find((x) => x.ref.endsWith(`/${c.id}`))!; };
    const dog = card("il cane");
    expect(dog).toMatchObject({ kind: "mine", dir: "read", lang: "it", state: State.Review, stability: 31.5, difficulty: 4.2, reps: 5, lapses: 0 });
    const days = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
    expect(days(dog.due, dog.last!)).toBe(30);
    // Sin FSRS en Anki, la memoria se estima con el intervalo.
    const window = card("la finestra");
    expect(window).toMatchObject({ stability: 100, scheduled: 100, lapses: 2 });
    expect(days(window.due, dog.due)).toBe(68);
    expect(days(dog.due, card("la città").due)).toBe(14);
    const s = reduce({ ...EMPTY, settings: { ...DEFAULTS, learning: ["it"] } }, { type: "import", decks: r.decks, cards: r.cards });
    expect(s.mine).toHaveLength(r.decks.length);
    expect(deckDue(s, new Date(now.getTime() + 200 * 864e5))).toHaveLength(3);
  });
  it("volver a traer el mismo mazo lo actualiza sin perder lo estudiado aquí", async () => {
    const p = await openPackage(file("sin-progreso.apkg"));
    expect(p.studied).toBe(0);
    const base = { ...EMPTY, settings: { ...DEFAULTS, learning: ["it"] as Lang[] } };
    const r = convert(p, options(p, "it"));
    let s = reduce(base, { type: "import", decks: r.decks, cards: [] });
    const q = convert(await openPackage(file("nuevo.apkg")), options(p, "it"));
    s = reduce(s, { type: "import", decks: q.decks, cards: q.cards });
    const mine = s.cards;
    const again = convert(p, options(p, "it"));
    s = reduce(s, { type: "import", decks: again.decks, cards: again.cards });
    expect(s.mine.map((d) => d.id)).toEqual(r.decks.map((d) => d.id));
    expect(Object.keys(s.cards)).toEqual(Object.keys(mine));
  });
  it("lee los mazos generados por programas, con miles de notas y campos que se salen de la página", async () => {
    const src = file("generado.apkg");
    const p = await openPackage(src);
    expect(p.notes).toHaveLength(3000);
    expect(guessLang(p, guessTongue, ["pt"], ["es"])).toBe("pt");
    const r = convert(p, options(p, "pt"));
    expect(r.decks[0]!.name).toBe("Portugués generado");
    expect(r.decks[0]!.cards).toHaveLength(3000);
    const c = new Map(r.decks[0]!.cards.map((x) => [x.back, x.front]));
    for (let i = 0; i < 3000; i++) expect(c.get(`palabra ${i}`)?.startsWith(`não é a palavra ${i}, você sabe`)).toBe(true);
    expect(c.get("palabra 500")).toHaveLength(`não é a palavra 500, você sabe${" Isto é uma explicação comprida.".repeat(400)}`.length);
  });
  it("no carga el archivo entero para leer las notas", async () => {
    const small = new Uint8Array(readFileSync("tests/anki/nuevo.apkg"));
    const src = source(small);
    await openPackage(src);
    // El índice, la colección y la lista de medios. Ni los audios ni la base antigua, que pesa 51 KB.
    expect(src.bytes).toBeLessThan(small.length + 12_000);
  });
  it("explica qué falla cuando el archivo no sirve", async () => {
    await expect(openPackage(source(new Uint8Array(300)))).rejects.toThrow("zip");
    const good = new Uint8Array(readFileSync("tests/anki/nuevo.apkg"));
    await expect(openPackage(source(good.slice(0, good.length - 4000)))).rejects.toThrow("zip");
    const { zipSync } = await import("fflate");
    await expect(openPackage(source(zipSync({ "hola.txt": new Uint8Array([1]) })))).rejects.toThrow("anki");
    await expect(openPackage(source(zipSync({ "collection.anki2": new Uint8Array(4096) })))).rejects.toThrow("sqlite");
  });
});

describe("texto de los campos", () => {
  it("entiende lo que escriben los mazos de verdad", () => {
    expect(piece('<div>caf&eacute; &#233; &#xE9;</div><div>dos</div>[sound:a b.mp3]<img class="x" src="foto&amp;1.jpg"><img src=http://x.y/z.png>')).toEqual({ text: "café é é\ndos", sounds: ["a b.mp3"], images: ["foto&1.jpg"] });
    expect(clean("<style>.a{}</style>uno<script>x()</script> <b>dos</b><br>tres")).toBe("uno dos tres");
    expect(clean("{{c1::uno::pista}} y {{c2::dos}}")).toBe("uno y dos");
  });
  it("distingue las cinco lenguas con unas pocas palabras", () => {
    expect(guessTongue("the dog\nto eat\nwindow\nI would like a coffee")).toBe("en");
    expect(guessTongue("el perro\nla ventana\ncomer\nquiero un café")).toBe("es");
    expect(guessTongue("o cachorro\na janela\nvocê não sabe")).toBe("pt");
    expect(guessTongue("il cane\nla finestra\nmangiare")).toBe("it");
    expect(guessTongue("le chien\nla fenêtre\nmanger")).toBe("fr");
    expect(guessTongue("犬\n猫")).toBe(null);
    expect(guessTongue("1\n2\n3")).toBe(null);
  });
});
