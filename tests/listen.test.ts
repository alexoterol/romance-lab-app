import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dropped: string[] = [];
vi.mock("expo", () => ({ requireOptionalNativeModule: () => null }));
vi.mock("react-native", () => ({ Platform: { OS: "android" } }));
vi.mock("../src/ui/media", () => ({ dropTake: (x: string) => dropped.push(x) }));
vi.mock("../src/ui/speech", () => ({ localeOf: (l: string, st: { ptVariant: string }) => (l === "pt" ? `pt-${st.ptVariant}` : `${l}-XX`) }));

import { fetchLang, forgetFailures, giveUpOn, GRACE, joinParts, listen, LONGEST, pickLocale, recognizer, wayFor, type Recognizer, type Trouble } from "../src/ui/listen";

/** Hace de teléfono: repite los avisos en el orden en que los manda la librería en Android y en iOS. */
function phone(patch: Partial<Record<keyof Recognizer, unknown>> = {}) {
  const on = new Map<string, Set<(e?: unknown) => void>>();
  const native = {
    abort: vi.fn(), start: vi.fn(), stop: vi.fn(),
    addListener: (name: string, f: (e?: unknown) => void) => { const s = on.get(name) ?? new Set(); on.set(name, s.add(f)); return { remove: () => s.delete(f) }; },
    androidTriggerOfflineModelDownload: async () => ({ status: "download_success" }),
    getSupportedLocales: async () => ({ locales: ["pt-BR", "it-IT", "fr-FR"], installedLocales: ["pt_BR"] }),
    supportsOnDeviceRecognition: () => true, supportsRecording: () => true,
    ...patch,
  };
  return { native: native as unknown as Recognizer, start: native.start as ReturnType<typeof vi.fn>, stop: native.stop, abort: native.abort, emit: (n: string, e?: unknown) => [...(on.get(n) ?? [])].forEach((f) => f(e)), left: () => [...on.values()].reduce((a, s) => a + s.size, 0) };
}
const said = (isFinal: boolean, ...all: string[]) => ({ isFinal, results: all.map((transcript) => ({ transcript, confidence: 1, segments: [] })) });
function ear(patch?: Parameters<typeof phone>[0]) {
  const x = phone(patch);
  const heard: { uri: string | null; guesses: string[] }[] = [];
  const trouble: Trouble[] = [];
  const now = listen(x.native, "pt-BR", { onStart: () => undefined, onLevel: () => undefined, onHeard: (uri, guesses) => heard.push({ uri, guesses }), onTrouble: (t) => trouble.push(t) });
  return { ...x, now, heard, trouble };
}
const st = { ptVariant: "BR", marks: true } as const;

beforeEach(() => { vi.useFakeTimers(); forgetFailures(); dropped.length = 0; });
afterEach(() => { vi.useRealTimers(); });

describe("qué puede hacer cada teléfono", () => {
  it("sin el módulo, como en Expo Go, se compara de oído", async () => {
    expect(recognizer).toBeNull();
    expect(await wayFor("pt", st, null)).toEqual({ kind: "ear" });
  });
  it("vale otra variedad de la misma lengua, y si falta se ofrece bajarla solo en Android", async () => {
    const { native } = phone();
    expect(await wayFor("pt", { ...st, ptVariant: "PT" }, native)).toEqual({ kind: "words", locale: "pt_BR" });
    expect(await wayFor("it", st, native, "android")).toEqual({ kind: "fetch", locale: "it-IT" });
    expect(await wayFor("it", st, native, "ios")).toEqual({ kind: "ear" });
    expect(await wayFor("es", st, native, "android")).toEqual({ kind: "ear" });
    expect(pickLocale("pt-PT", ["pt-BR", "pt_PT"])).toBe("pt_PT");
  });
  it("nunca reconoce donde Android usaría un servicio con conexión", async () => {
    expect(await wayFor("pt", st, phone({ supportsRecording: () => false }).native, "android")).toEqual({ kind: "ear" });
    expect(await wayFor("pt", st, phone({ supportsOnDeviceRecognition: () => false }).native, "android")).toEqual({ kind: "ear" });
  });
  it("respeta el ajuste, recuerda la lengua que falló y no espera para siempre", async () => {
    const { native } = phone();
    expect(await wayFor("pt", { ...st, marks: false }, native)).toEqual({ kind: "ear" });
    giveUpOn("pt-BR");
    expect(await wayFor("pt", st, native)).toEqual({ kind: "ear" });
    forgetFailures();
    const slow = wayFor("pt", st, phone({ getSupportedLocales: () => new Promise(() => undefined) }).native);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await slow).toEqual({ kind: "ear" });
  });
  it("una descarga solo está lista cuando termina", async () => {
    expect(await fetchLang("it-IT", phone().native)).toBe(true);
    expect(await fetchLang("it-IT", phone({ androidTriggerOfflineModelDownload: async () => ({ status: "opened_dialog" }) }).native)).toBe(false);
    expect(await fetchLang("it-IT", null)).toBe(false);
  });
});

describe("escuchar una frase", () => {
  it("pide siempre que no salga del teléfono y no chiva la respuesta", () => {
    const o = ear().start.mock.calls[0]![0];
    expect(o.requiresOnDeviceRecognition).toBe(true);
    expect(o.contextualStrings).toBeUndefined();
  });
  it("entrega lo entendido con su grabación, una sola vez", () => {
    const x = ear();
    x.emit("start"); x.emit("audiostart", { uri: "file:///a.wav" });
    x.emit("result", said(false, "o livro")); x.emit("result", said(true, "o livro é novo", "o livro e novo"));
    x.emit("audioend", { uri: "file:///a.wav" }); x.emit("end"); x.emit("end");
    expect(x.heard).toEqual([{ uri: "file:///a.wav", guesses: ["o livro é novo", "o livro e novo"] }]);
    expect([x.trouble, x.left(), dropped]).toEqual([[], 0, []]);
  });
  it("une una frase partida por una pausa, y se conforma con lo parcial si no llega más", () => {
    const x = ear();
    x.emit("result", said(true, "o livro")); x.emit("result", said(true, " é novo")); x.emit("end");
    expect(x.heard[0]!.guesses).toEqual(["o livro é novo"]);
    const y = ear();
    y.emit("result", said(false, "o livro é")); y.emit("end");
    expect(y.heard[0]!.guesses).toEqual(["o livro é"]);
    expect(joinParts([["a", "x"], ["b", "y"]])).toEqual(["a b", "x b", "a y"]);
  });
  it("distingue el silencio de una voz que no se entiende, y borra lo que no sirve", () => {
    const x = ear();
    x.emit("audiostart", { uri: "file:///nada.wav" }); x.emit("error", { error: "no-speech" }); x.emit("end");
    expect([x.heard, x.trouble, dropped]).toEqual([[], ["silence"], ["file:///nada.wav"]]);
    const y = ear();
    y.emit("nomatch"); y.emit("end");
    expect(y.heard).toEqual([{ uri: null, guesses: [] }]);
  });
  it("cada fallo, a su sitio", () => {
    for (const [error, t] of [["not-allowed", "offline"], ["language-not-supported", "offline"], ["network", "offline"], ["audio-capture", "mic"], ["interrupted", "mic"]] as const) {
      const x = ear();
      x.emit("error", { error }); x.emit("end");
      expect(x.trouble, error).toEqual([t]);
    }
    expect(ear({ start: vi.fn(() => { throw new Error("no"); }) }).trouble).toEqual(["offline"]);
  });
  it("para solo, no espera para siempre, y si se cancela no dice nada", () => {
    const x = ear();
    x.emit("result", said(false, "o livro"));
    vi.advanceTimersByTime(LONGEST);
    expect(x.stop).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(GRACE);
    expect([x.heard.length, (x.abort as ReturnType<typeof vi.fn>).mock.calls.length]).toEqual([1, 1]);
    const y = ear();
    y.emit("audiostart", { uri: "file:///b.wav" });
    y.now.cancel();
    y.emit("result", said(true, "o livro")); y.emit("end");
    expect([y.heard, y.trouble, y.left(), dropped]).toEqual([[], [], 0, ["file:///b.wav"]]);
  });
});
