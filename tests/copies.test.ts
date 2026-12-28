import { beforeEach, describe, expect, it, vi } from "vitest";
import { grade, newCard, Rating } from "../src/core/srs";
import { copyDue, dayKey, DEFAULTS, EMPTY, parseBackup, type AppState } from "../src/core/state";
import { backup } from "../src/core/storage";
import { adDue } from "../src/core/access";

const disk = new Map<string, string>();
/** Lo justo de expo-file-system, en memoria. */
vi.mock("expo-file-system", () => {
  const join = (x: (string | { uri: string })[]) => x.map((y) => (typeof y === "string" ? y : y.uri)).join("/");
  class File {
    uri: string;
    constructor(...x: (string | { uri: string })[]) { this.uri = join(x); }
    get name() { return this.uri.split("/").pop()!; }
    get exists() { return disk.has(this.uri); }
    create() { disk.set(this.uri, ""); }
    async write(t: string) { disk.set(this.uri, t); }
    async text() { return disk.get(this.uri)!; }
    async move(to: File, o?: { overwrite?: boolean }) { if (to.exists && !o?.overwrite) throw new Error("ya existe"); disk.set(to.uri, disk.get(this.uri)!); disk.delete(this.uri); }
    delete() { disk.delete(this.uri); }
  }
  class Directory {
    uri: string;
    constructor(...x: (string | { uri: string })[]) { this.uri = join(x); }
    get exists() { return [...disk.keys()].some((k) => k.startsWith(this.uri)); }
    create() { /* Las carpetas no se cuentan. */ }
    list() { return [...disk.keys()].filter((k) => k.startsWith(`${this.uri}/`)).map((k) => new File(k)); }
  }
  return { File, Directory, Paths: { document: { uri: "doc" }, cache: { uri: "cache" } } };
});
const { copyDays, keepCopy, readCopy } = await import("../src/ui/copies");

const withCards = (n: number): AppState => ({
  ...EMPTY, settings: DEFAULTS, days: { "2026-12-20": { pt: { n: 3, ok: 2, fresh: 1 } } },
  cards: Object.fromEntries(Array.from({ length: n }, (_, i) => { const c = grade(newCard("word", `w${i}`, "pt", new Date("2026-12-20T10:00:00")), Rating.Good, new Date("2026-12-20T10:00:00")); return [c.id, c]; })),
});
const on = (day: string) => vi.setSystemTime(new Date(`${day}T10:00:00`));

describe("copias automáticas", () => {
  beforeEach(() => { disk.clear(); vi.useFakeTimers(); });
  it("una por día, las tres últimas, y se vuelven a leer enteras", async () => {
    for (const [i, day] of ["2026-12-25", "2026-12-26", "2026-12-28", "2026-12-29"].entries()) { on(day); await keepCopy(withCards(i + 1)); await keepCopy(withCards(50)); }
    expect(await copyDays()).toEqual(["2026-12-29", "2026-12-28", "2026-12-26"]);
    const got = (await readCopy("2026-12-28"))!;
    expect(Object.keys(got.cards)).toHaveLength(3);
    expect(got).toEqual(parseBackup(backup(withCards(3))));
    expect([...disk.keys()].some((k) => k.endsWith(".tmp"))).toBe(false);
  });
  it("antes de borrar todo guarda lo de ahora, y un segundo borrado no la tapa", async () => {
    on("2026-12-28");
    await keepCopy(withCards(2));
    await keepCopy(withCards(9), true);
    await keepCopy(withCards(1), true);
    await keepCopy(EMPTY, true);
    expect(Object.keys((await readCopy(dayKey()))!.cards)).toHaveLength(9);
  });
  it("sin progreso no crea nada", async () => {
    await keepCopy(EMPTY);
    expect(await copyDays()).toEqual([]);
  });
});

describe("aviso de sacar una copia", () => {
  const days = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-12-${String(i + 1).padStart(2, "0")}`, { pt: { n: 1, ok: 1, fresh: 0 } }]));
  const s = (n: number, copied: string | null): AppState => ({ ...EMPTY, settings: { ...DEFAULTS, copied }, days: days(n) });
  const now = new Date("2026-12-28T10:00:00");
  it("a la semana de estudio, y después una vez al mes", () => {
    expect([copyDue(s(6, null), now), copyDue(s(7, null), now), copyDue(s(20, "2026-12-01"), now), copyDue(s(20, "2026-11-20"), now)]).toEqual([false, true, false, true]);
  });
});

it("entre dos anuncios pasan al menos tres minutos", () => {
  const t = Date.now();
  expect([adDue(0, t), adDue(t - 60_000, t), adDue(t - 180_000, t)]).toEqual([true, false, true]);
});
