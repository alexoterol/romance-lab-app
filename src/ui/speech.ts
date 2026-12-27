import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import type { Settings } from "../core/state";
import type { Lang } from "../core/types";

const LOCALE: Record<Lang, string> = { es: "es-MX", pt: "pt-BR", it: "it-IT", fr: "fr-FR" };

/** Lenguas con voz en el aparato. Sin voz propia, mejor callar que leer italiano con acento inglés. */
let voices: Speech.Voice[] | null = null;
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

const base = (code: string) => code.toLowerCase().replace("_", "-").split("-")[0];
export const hasVoice = (lang: Lang) => !!voices?.some((v) => base(v.language) === lang);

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

export function say(text: string, lang: Lang, st: Pick<Settings, "ptVariant">, onDone?: () => void) {
  if (!hasVoice(lang)) {
    onDone?.();
    return;
  }
  const language = lang === "pt" && st.ptVariant === "PT" ? "pt-PT" : LOCALE[lang];
  const pick = voices?.find((v) => v.language.replace("_", "-") === language) ?? voices?.find((v) => base(v.language) === lang);
  Speech.stop();
  Speech.speak(text, { language: pick?.language ?? language, voice: pick?.identifier, rate: 0.92, onDone, onError: onDone, onStopped: undefined });
}
export const hush = () => Speech.stop();
