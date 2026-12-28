import { describe, expect, it, vi } from "vitest";
import { bridgesOf, WORDS } from "../src/content";
import { DEFAULTS, parseBackup, EMPTY } from "../src/core/state";
import { atTurn } from "../src/core/turns";
import { LANGS } from "../src/core/types";
import { askedLanguage, pickVoice, placeOf, voicesFor, type PhoneVoice } from "../src/core/voices";

const v = (identifier: string, language: string, more: Partial<PhoneVoice> = {}): PhoneVoice => ({ identifier, language, name: identifier, ...more });
const st = DEFAULTS;
/** Como los entrega cada sistema, con una voz inglesa por medio. */
const ANDROID = [
  v("en-us-x-iob-local", "en-US"), v("es-us-x-esc-network", "es-US"), v("es-us-x-sfb-local", "es-US"), v("es-es-x-eea-network", "es-ES"), v("es-es-x-eed-local", "es-ES"),
  v("pt-pt-x-jfb-local", "pt-PT"), v("pt-br-x-afs-local", "pt-BR"), v("it-it-x-itb-local", "it-IT"), v("fr-ca-x-caa-local", "fr-CA"), v("fr-fr-x-fra-local", "fr-FR"),
];
const IOS = [
  v("com.apple.eloquence.es-MX.Eddy", "es-MX"), v("com.apple.voice.compact.es-ES.Monica", "es-ES"), v("com.apple.voice.compact.es-MX.Paulina", "es-MX"), v("com.apple.voice.enhanced.es-MX.Paulina", "es-MX", { quality: "Enhanced" }),
];
const WEB = [
  v("Microsoft David", "en-US", { localService: true }), v("Microsoft Dalia Multilingual Online", "es-MX", { localService: false }), v("Google español de Estados Unidos", "es-US", { localService: false }),
  v("Google español", "es-ES", { localService: false }), v("Microsoft Sabina", "es-MX", { localService: true }),
];
const shuffled = <T,>(x: T[]) => [...x].reverse();

describe("qué voz lee cada lengua", () => {
  it("nunca una de otra lengua, esté la lista como esté", () => {
    for (const all of [ANDROID, IOS, WEB]) for (const l of LANGS) for (const list of [all, shuffled(all)])
      expect(voicesFor(list, l, st).every((x) => x.language.startsWith(l)), l).toBe(true);
    expect(pickVoice([v("x", "en-US")], "es", st)).toBeUndefined();
  });
  it("siempre la misma, aunque el sistema cambie el orden", () => {
    for (const [all, id] of [[ANDROID, "es-es-x-eed-local"], [IOS, "com.apple.voice.enhanced.es-MX.Paulina"], [WEB, "Microsoft Sabina"]] as const)
      expect([pickVoice(all, "es", st)?.identifier, pickVoice(shuffled([...all]), "es", st)?.identifier]).toEqual([id, id]);
  });
  it("deja para el final las que se pasan al inglés, y las usa si no hay otra", () => {
    expect(voicesFor(ANDROID, "es", st).slice(-1)[0]!.language).toBe("es-US");
    expect(voicesFor(WEB, "es", st).slice(-1)[0]!.identifier).toContain("Multilingual");
    expect(pickVoice(ANDROID.filter((x) => x.language !== "es-ES"), "es", st)?.identifier).toBe("es-us-x-sfb-local");
  });
  it("respeta la variedad de portugués y prefiere el francés de Francia", () => {
    expect(pickVoice(ANDROID, "pt", st)?.language).toBe("pt-BR");
    expect(pickVoice(ANDROID, "pt", { ...st, ptVariant: "PT" })?.language).toBe("pt-PT");
    expect(pickVoice(ANDROID, "fr", st)?.language).toBe("fr-FR");
  });
  it("manda la elegida en Ajustes mientras siga instalada", () => {
    const mine = { ...st, voices: { es: "es-us-x-sfb-local" } };
    expect(pickVoice(ANDROID, "es", mine)?.identifier).toBe("es-us-x-sfb-local");
    expect(pickVoice(IOS, "es", mine)?.identifier).toBe("com.apple.voice.enhanced.es-MX.Paulina");
  });
  it("a Android se le pide la lengua sin región: con ella pone el idioma del teléfono", () => {
    expect(askedLanguage(v("a", "es-MX"), "android")).toBe("es");
    expect(askedLanguage(v("a", "pt_BR"), "ios")).toBe("pt-BR");
    expect([placeOf(v("a", "es-MX"), "es"), placeOf(v("a", "es-ES"), "en"), placeOf(v("a", "it"), "es")]).toEqual(["México", "Spain", ""]);
  });
  it("una copia anterior se abre sin voces elegidas", () => {
    const { voices: _v, ...old } = DEFAULTS;
    expect(parseBackup(JSON.stringify({ ...EMPTY, settings: old }))!.settings!.voices).toEqual({});
  });
});

describe("la palabra de la portada", () => {
  const pool = WORDS.filter((w) => w.latin && !w.otherOrigin && bridgesOf(w.id).some((b) => b.kind === "sound"));
  it("pasa por todas antes de repetir", () => {
    expect(new Set(pool.map((_, i) => atTurn(pool, 500 + i).id)).size).toBe(pool.length);
    expect(new Set([0, 1, 2, 3].map((i) => atTurn(Array.from({ length: 34 }, (_, n) => n), i))).size).toBe(4);
  });
  it("cambia cada vez que se abre la app, y también si se queda abierta de un día para otro", async () => {
    const disk = new Map<string, string>();
    vi.doMock("@react-native-async-storage/async-storage", () => ({ default: { getItem: async (k: string) => disk.get(k) ?? null, setItem: async (k: string, x: string) => void disk.set(k, x) } }));
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) {
      vi.resetModules();
      const { loadTurn, turnOn } = await import("../src/ui/launch");
      await loadTurn("2026-12-28");
      seen.push(turnOn("2026-12-28"));
      expect(turnOn("2026-12-28")).toBe(seen[i]);
      if (i === 2) seen.push(turnOn("2026-12-29"));
    }
    expect(seen.map((x) => x - seen[0]!)).toEqual([0, 1, 2, 3]);
  });
});
