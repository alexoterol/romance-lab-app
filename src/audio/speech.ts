/**
 * Text-to-speech for listening exercises.
 *
 * The course ships no audio files, so listening prompts are synthesised on
 * device. That is a real limitation worth knowing about: TTS pronunciation is
 * serviceable for comprehension but is not a native speaker, and voice
 * availability varies by device — Android in particular may lack a voice for
 * some locales. When no voice is available the exercise degrades to showing
 * the transcript, so the learner is never stuck on a silent screen.
 */

import * as Speech from 'expo-speech';

/** Slightly under natural pace: these are language learners. */
const DEFAULT_RATE = 0.85;

let availabilityCache: Promise<Set<string>> | null = null;

/** Language tags (lowercased, e.g. "es-es" and "es") the device can speak. */
async function loadAvailableLocales(): Promise<Set<string>> {
  const tags = new Set<string>();
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    for (const voice of voices) {
      if (!voice.language) continue;
      const tag = voice.language.toLowerCase().replace('_', '-');
      tags.add(tag);
      const base = tag.split('-')[0];
      if (base) tags.add(base);
    }
  } catch {
    // Some platforms reject this call before the engine warms up; treat it as
    // "unknown" rather than "unavailable" and let speak() try anyway.
  }
  return tags;
}

export function getAvailableLocales(): Promise<Set<string>> {
  if (!availabilityCache) availabilityCache = loadAvailableLocales();
  return availabilityCache;
}

/**
 * True if the device is likely to have a voice for this locale. Returns true
 * when the voice list is unavailable, so we attempt playback rather than
 * hiding the feature on a false negative.
 */
export async function canSpeak(locale: string): Promise<boolean> {
  const available = await getAvailableLocales();
  if (available.size === 0) return true;
  const tag = locale.toLowerCase();
  const base = tag.split('-')[0] ?? tag;
  return available.has(tag) || available.has(base);
}

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onDone?: () => void;
  onError?: () => void;
}

export function speak(text: string, locale: string, options: SpeakOptions = {}): void {
  const { rate = DEFAULT_RATE, onStart, onDone, onError } = options;
  try {
    Speech.stop();
    Speech.speak(text, {
      language: locale,
      rate,
      onStart,
      onDone,
      onStopped: onDone,
      onError: () => onError?.(),
    });
  } catch {
    onError?.();
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // Nothing playing; nothing to do.
  }
}
