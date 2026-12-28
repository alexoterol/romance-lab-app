/**
 * El reconocimiento de voz del teléfono, sin salir del teléfono.
 *
 * La app no usa la red, y esto no puede ser la excepción. Pedir que sea «dentro del
 * aparato» no basta en todas partes:
 *
 *  - En iOS, la lengua que no tiene modelo propio falla en vez de ir a un servidor.
 *    Además, reconocer en un servidor exige el permiso de reconocimiento de voz, y la
 *    app nunca lo pide: solo pide el micrófono. No hay que añadirlo.
 *  - Android no tiene un reconocedor aparte hasta la versión 13, y antes usaría el
 *    normal. Esos teléfonos no pasan de `ways`.
 *
 * Donde no se puede, uno se graba y se compara de oído. En Expo Go, siempre.
 */
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";
import type { Settings } from "../core/state";
import type { Lang } from "../core/types";
import { dropTake } from "./media";
import { localeOf } from "./speech";

type Module = typeof import("expo-speech-recognition")["ExpoSpeechRecognitionModule"];
export type Recognizer = Pick<Module, "abort" | "addListener" | "androidTriggerOfflineModelDownload" | "getSupportedLocales" | "start" | "stop" | "supportsOnDeviceRecognition" | "supportsRecording">;

/** No está en Expo Go ni en el navegador. La entrada de la librería falla si falta, así que de ella solo se usan los tipos. */
export const recognizer = requireOptionalNativeModule<Module>("ExpoSpeechRecognition") as Recognizer | null;

/** words: el teléfono dice qué entendió. fetch: podría, si se descarga la lengua. ear: a comparar de oído. */
export type Way = { kind: "words"; locale: string } | { kind: "fetch"; locale: string } | { kind: "ear" };
const EAR: Way = { kind: "ear" };

const flat = (x: string) => x.toLowerCase().replace(/_/g, "-");
const base = (x: string) => flat(x).split("-")[0]!;
/** Lenguas que han fallado desde que se abrió la app: no merece la pena insistir. */
const failed = new Set<string>();
export const giveUpOn = (locale: string) => void failed.add(base(locale));
export const forgetFailures = () => failed.clear();
/** La variedad pedida o, si no está, otra de la misma lengua. */
export const pickLocale = (want: string, list: readonly string[]) => list.find((x) => flat(x) === flat(want)) ?? list.find((x) => base(x) === base(want));

/** Preguntar a Android qué lenguas tiene es llamar a otra app, y puede no contestar. */
const PATIENCE = 3_000;
async function ask(want: string, native: Recognizer | null, os: string): Promise<Way> {
  if (!native || failed.has(base(want))) return EAR;
  try {
    // Grabar a la vez que se reconoce llegó con Android 13, igual que el reconocedor propio del teléfono.
    if (!native.supportsRecording() || (os === "android" && !native.supportsOnDeviceRecognition())) return EAR;
    const { locales, installedLocales } = await native.getSupportedLocales({});
    const here = pickLocale(want, installedLocales);
    if (here) return { kind: "words", locale: here };
    const there = os === "android" ? pickLocale(want, locales) : undefined;
    return there ? { kind: "fetch", locale: there } : EAR;
  } catch {
    return EAR;
  }
}
export function wayFor(lang: Lang, st: Pick<Settings, "ptVariant" | "marks">, native: Recognizer | null = recognizer, os: string = Platform.OS): Promise<Way> {
  if (!st.marks) return Promise.resolve(EAR);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<Way>((ok) => { timer = setTimeout(() => ok(EAR), PATIENCE); });
  return Promise.race([ask(localeOf(lang, st), native, os), late]).finally(() => clearTimeout(timer));
}

/** Pide a Android que baje una lengua. Verdadero si ya se puede usar. */
export async function fetchLang(locale: string, native: Recognizer | null = recognizer): Promise<boolean> {
  try {
    return (await native?.androidTriggerOfflineModelDownload({ locale }))?.status === "download_success";
  } catch {
    return false;
  }
}

/** silence: no se oyó nada. offline: al final esta lengua no se puede. mic: falló la grabación. */
export type Trouble = "silence" | "offline" | "mic";
export interface Ears {
  onStart: () => void;
  /** De 0 a 1. */
  onLevel: (n: number) => void;
  /** Lo entendido, de más a menos probable. Vacío: hubo voz, pero ni una palabra. */
  onHeard: (uri: string | null, guesses: string[]) => void;
  onTrouble: (x: Trouble) => void;
}
export interface Listening { stop: () => void; cancel: () => void }

/** La grabación va siempre al mismo archivo. */
export const TAKE = "romanica-toma.wav";
export const LONGEST = 15_000;
/** Lo que se espera la respuesta después de parar. */
export const GRACE = 5_000;
const WHY: Record<string, Trouble> = { "no-speech": "silence", "speech-timeout": "silence", "not-allowed": "offline", "service-not-allowed": "offline", "language-not-supported": "offline", network: "offline" };

/**
 * Escucha una frase. A propósito no se le dice al reconocedor cuál es: le haría oír
 * la respuesta buena, que es justo lo que se quiere comprobar.
 */
export function listen(native: Recognizer, locale: string, ears: Ears): Listening {
  /** Una pausa parte la frase en varias respuestas, cada una con sus alternativas. */
  const parts: string[][] = [];
  let partial: string[] = [];
  let uri: string | null = null;
  let why: Trouble | null = null;
  let voice = false;
  let over = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const subs = [
    native.addListener("start", ears.onStart),
    // De -2 a 10; por debajo de 0 no se oye.
    native.addListener("volumechange", ({ value }) => ears.onLevel(Math.max(0, Math.min(1, value / 10)))),
    native.addListener("result", ({ isFinal, results }) => {
      const got = results.map((x) => x.transcript.trim()).filter(Boolean);
      if (!got.length) return;
      if (isFinal) { parts.push(got); partial = []; } else partial = got;
    }),
    native.addListener("nomatch", () => { voice = true; }),
    native.addListener("audiostart", (e) => { uri = e.uri ?? uri; }),
    native.addListener("audioend", (e) => { uri = e.uri ?? uri; }),
    native.addListener("error", ({ error }) => { why = WHY[error] ?? "mic"; }),
    // Siempre llega el último, después de una respuesta o de un fallo.
    native.addListener("end", () => settle()),
  ];
  const release = () => { over = true; clearTimeout(timer); subs.forEach((x) => x.remove()); };
  function settle() {
    if (over) return;
    release();
    const got = joinParts(partial.length ? [...parts, partial] : parts);
    if (got.length || (voice && why !== "silence")) return ears.onHeard(uri, got);
    if (uri) dropTake(uri);
    ears.onTrouble(why ?? "silence");
  }
  function stop() {
    if (over) return;
    clearTimeout(timer);
    timer = setTimeout(() => { native.abort(); settle(); }, GRACE);
    native.stop();
  }
  timer = setTimeout(stop, LONGEST);
  try {
    native.start({
      lang: locale, requiresOnDeviceRecognition: true, interimResults: true, maxAlternatives: 3, androidAudioFocus: true,
      recordingOptions: { persist: true, outputFileName: TAKE }, volumeChangeEventOptions: { enabled: true, intervalMillis: 100 },
    });
  } catch {
    release();
    ears.onTrouble("offline");
  }
  return { stop, cancel: () => { if (over) return; release(); native.abort(); if (uri) dropTake(uri); } };
}

/** Une los trozos y ofrece cada alternativa en su sitio. */
export function joinParts(parts: readonly string[][]): string[] {
  if (!parts.length) return [];
  const best = parts.map((x) => x[0]!);
  return [best.join(" "), ...parts.flatMap((x, i) => x.slice(1).map((alt) => best.map((y, k) => (k === i ? alt : y)).join(" ")))];
}
