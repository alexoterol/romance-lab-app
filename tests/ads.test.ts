import { beforeEach, describe, expect, it, vi } from "vitest";

let native = true;
vi.mock("react-native", () => ({ Platform: { OS: "android" }, TurboModuleRegistry: { get: () => (native ? {} : null) } }));

type Listener = () => void;
/** La librería de Google, de mentira: apunta lo que se le pide. */
function fake({ allowed = true, form = async () => ({}) }: { allowed?: boolean; form?: () => Promise<unknown> } = {}) {
  const log: string[] = [];
  const ads: { on: Record<string, Listener[]>; fire: (e: string) => void; opts: unknown }[] = [];
  const sdk = { setRequestConfiguration: async () => void log.push("config"), initialize: async () => void log.push("init") };
  const lib = {
    default: () => sdk,
    TestIds: { INTERSTITIAL: "prueba" }, MaxAdContentRating: { PG: "PG" },
    AdEventType: { LOADED: "loaded", ERROR: "error", CLOSED: "closed" },
    AdsConsent: { gatherConsent: async () => { log.push("consent"); return form(); }, getConsentInfo: async () => ({ canRequestAds: allowed }) },
    InterstitialAd: {
      createForAdRequest: (unit: string, opts: unknown) => {
        const on: Record<string, Listener[]> = {};
        const ad = { on, opts, fire: (e: string) => [...(on[e] ?? [])].forEach((f) => f()) };
        ads.push(ad);
        return {
          addAdEventListener: (e: string, f: Listener) => { (on[e] ??= []).push(f); return () => { on[e] = on[e]!.filter((x) => x !== f); }; },
          load: () => log.push(`load ${unit}`), show: async () => void log.push("show"),
        };
      },
    },
  };
  vi.doMock("react-native-google-mobile-ads", () => lib);
  return { log, ads };
}
const fresh = async () => { vi.resetModules(); return import("../src/ui/ads"); };
const tick = () => new Promise((r) => setTimeout(r, 0));

describe("anuncios", () => {
  beforeEach(() => { native = true; });
  it("primero el consentimiento, después arrancar y pedir uno sin personalizar", async () => {
    const { log, ads } = fake();
    await (await fresh()).prepare();
    expect(log).toEqual(["consent", "config", "init", "load prueba"]);
    expect(ads[0]!.opts).toEqual({ requestNonPersonalizedAdsOnly: true });
  });
  it("sin permiso no arranca ni pide nada, y no deja a nadie esperando", async () => {
    const { log } = fake({ allowed: false });
    const m = await fresh();
    await m.prepare();
    expect(await m.showAd()).toBe(false);
    expect(log).not.toContain("init");
  });
  it("espera a que se cierre y prepara el siguiente", async () => {
    const { log, ads } = fake();
    const m = await fresh();
    await m.prepare();
    expect(await m.showAd()).toBe(false);
    ads[0]!.fire("loaded");
    let seen: boolean | null = null;
    void m.showAd().then((x) => { seen = x; });
    await tick();
    expect([seen, log.includes("show")]).toEqual([null, true]);
    ads[0]!.fire("closed");
    await tick();
    expect([seen, ads.length]).toEqual([true, 2]);
  });
  it("si falla la carga, sigue y lo pide otra vez en la siguiente pausa", async () => {
    const { ads } = fake();
    const m = await fresh();
    await m.prepare();
    ads[0]!.fire("error");
    expect(await m.showAd()).toBe(false);
    expect(ads).toHaveLength(2);
  });
  it("uno que lleva casi una hora esperando ya no se enseña", async () => {
    const { log, ads } = fake();
    const m = await fresh();
    await m.prepare();
    ads[0]!.fire("loaded");
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 56 * 60_000);
    expect(await m.showAd()).toBe(false);
    expect(log).not.toContain("show");
    vi.restoreAllMocks();
  });
  it("en Expo Go, donde no existe la librería, no pasa nada", async () => {
    native = false;
    const { log } = fake();
    const m = await fresh();
    await m.prepare();
    expect([await m.showAd(), await m.canChangeConsent()]).toEqual([false, false]);
    expect(log).toEqual([]);
  });
});
