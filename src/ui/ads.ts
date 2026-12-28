/**
 * Los anuncios de quien elige seguir gratis. La librería de Google no se carga
 * ni se conecta hasta que se elige esa opción.
 */
import type * as Google from "react-native-google-mobile-ads";
import { Platform, TurboModuleRegistry } from "react-native";
import { AD_UNIT } from "../config";

/** Google da por caducado un anuncio que lleva una hora esperando. */
const FRESH = 55 * 60_000;

let google: typeof Google | null = null;
let starting: Promise<void> | null = null;
let on = false;
let ready: { ad: Google.InterstitialAd; at: number } | null = null;
let loading = false;

/**
 * En Expo Go no existe la parte nativa: se sigue igual, sin anuncios. Hay que
 * mirarlo antes de cargar, porque un fallo al cargar con la app en marcha la cierra.
 */
async function library(): Promise<typeof Google | null> {
  if (!google && TurboModuleRegistry.get("RNGoogleMobileAdsInterstitialModule")) google = await import("react-native-google-mobile-ads");
  return google;
}

function load() {
  if (!google || !on || loading) return;
  loading = true;
  const unit = (Platform.OS === "ios" ? AD_UNIT.ios : AD_UNIT.android) || google.TestIds.INTERSTITIAL;
  const ad = google.InterstitialAd.createForAdRequest(unit, { requestNonPersonalizedAdsOnly: true });
  const off = [
    ad.addAdEventListener(google.AdEventType.LOADED, () => { loading = false; ready = { ad, at: Date.now() }; end(); }),
    // Sin conexión o sin anuncios: se vuelve a pedir en la siguiente pausa.
    ad.addAdEventListener(google.AdEventType.ERROR, () => { loading = false; end(); }),
  ];
  const end = () => off.forEach((f) => f());
  ad.load();
}

/** Pide el consentimiento donde es obligatorio y deja listo el primer anuncio. */
export function prepare(): Promise<void> {
  starting ??= (async () => {
    const g = await library();
    if (!g) return;
    await g.AdsConsent.gatherConsent().catch(() => undefined);
    if (!(await g.AdsConsent.getConsentInfo()).canRequestAds) return;
    await g.default().setRequestConfiguration({ maxAdContentRating: g.MaxAdContentRating.PG });
    await g.default().initialize();
    on = true;
    load();
  })()
    .catch(() => undefined)
    // Si no se pudo, por ejemplo sin conexión, se prueba otra vez en la siguiente pausa.
    .finally(() => { if (!on) starting = null; });
  return starting;
}

/** Enseña el anuncio y espera a que se cierre. Si no hay ninguno listo, sigue sin esperar: nadie se queda sin estudiar por eso. */
export async function showAd(): Promise<boolean> {
  if (!google || !on) { void prepare(); return false; }
  const now = ready;
  ready = null;
  if (!now || Date.now() - now.at > FRESH) { load(); return false; }
  const { AdEventType } = google;
  return new Promise((done) => {
    const end = (seen: boolean) => { off.forEach((f) => f()); load(); done(seen); };
    const off = [now.ad.addAdEventListener(AdEventType.CLOSED, () => end(true)), now.ad.addAdEventListener(AdEventType.ERROR, () => end(false))];
    now.ad.show().catch(() => end(false));
  });
}

/** Donde la ley lo pide, se puede cambiar de opinión sobre el consentimiento. */
export async function canChangeConsent(): Promise<boolean> {
  const g = await library();
  if (!g) return false;
  const { privacyOptionsRequirementStatus: x } = await g.AdsConsent.getConsentInfo();
  return x === g.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
}
export async function changeConsent(): Promise<void> {
  await (await library())?.AdsConsent.showPrivacyOptionsForm();
}
