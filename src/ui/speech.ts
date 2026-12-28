import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import type { Settings } from "../core/state";
import type { Lang } from "../core/types";
import { askedLanguage, baseOf, pickVoice, voicesFor, type PhoneVoice } from "../core/voices";

const LOCALE: Record<Lang, string> = { es: "es-MX", pt: "pt-BR", it: "it-IT", fr: "fr-FR" };
/** La variedad con la que se habla y se escucha cada lengua. */
export const localeOf = (lang: Lang, st: Pick<Settings, "ptVariant">): string => (lang === "pt" && st.ptVariant === "PT" ? "pt-PT" : LOCALE[lang]);

/** Lenguas con voz en el aparato. Sin voz propia, mejor callar que leer italiano con acento inglés. */
let voices: PhoneVoice[] | null = null;
const listeners = new Set<() => void>();

async function load(tries = 5): Promise<void> {
  try {
    voices = await Speech.getAvailableVoicesAsync();
  } catch {
    voices = [];
  }
  // Los navegadores entregan la lista con retraso.
  if (!voices.length && tries > 0) setTimeout(() => void load(tries - 1), 600);
  listeners.forEach((f) => f());
}
void load();
/** Al volver a la app: quizá se acaba de instalar una voz. */
export const refreshVoices = () => void load(0);

/** Ya se sabe qué voces hay. Antes de eso, no conviene decir que falta ninguna. */
export const voicesKnown = () => voices !== null;
export const hasVoice = (lang: Lang) => !!voices?.some((v) => baseOf(v.language) === lang);

export function useVoices(): (lang: Lang) => boolean {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  return hasVoice;
}

/** Las voces instaladas para una lengua, y cuál está puesta. */
export function voiceChoice(lang: Lang, st: Pick<Settings, "ptVariant" | "voices">) {
  const list = voicesFor(voices ?? [], lang, st);
  const now = pickVoice(voices ?? [], lang, st);
  return { list, now, at: now ? list.indexOf(now) : -1 };
}

export function say(text: string, lang: Lang, st: Pick<Settings, "ptVariant" | "voices">, onDone?: () => void, slow = false) {
  const pick = pickVoice(voices ?? [], lang, st);
  // Sin voz de esa lengua, callar: leída por otra sonaría a otra cosa.
  if (!pick) {
    onDone?.();
    return;
  }
  Speech.stop();
  // «el collar (de un animal)»: la aclaración se lee, no se dice.
  Speech.speak(text.replace(/\s*\([^)]*\)/g, "").trim() || text, { language: askedLanguage(pick, Platform.OS), voice: pick.identifier, rate: slow ? 0.6 : 0.92, onDone, onError: onDone, onStopped: undefined });
}
export const hush = () => Speech.stop();
