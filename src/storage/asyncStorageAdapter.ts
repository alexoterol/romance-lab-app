/**
 * AsyncStorage-backed persistence adapters for React Native.
 *
 * This file is the only place that touches @react-native-async-storage —
 * everything in src/core stays storage-agnostic and unit-testable in plain
 * Node (see the InMemoryAdapter used by the tests). Swap this file if you'd
 * rather use SQLite (expo-sqlite) for larger decks; nothing else needs to change.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PersistenceAdapter, SavedItem } from "../core/bookmarks";
import type { StudyCard } from "../core/srs";

const BOOKMARKS_KEY = "romanica:bookmarks";
const DECK_KEY = "romanica:deck";

export const bookmarksAdapter: PersistenceAdapter = {
  async load(): Promise<SavedItem[]> {
    const raw = await AsyncStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as SavedItem[]) : [];
  },
  async save(items: SavedItem[]): Promise<void> {
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(items));
  },
};

/** Dates don't round-trip through JSON automatically, so the deck adapter revives them. */
export async function loadDeck(): Promise<StudyCard[]> {
  const raw = await AsyncStorage.getItem(DECK_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw) as StudyCard[];
  return parsed.map((c) => ({
    ...c,
    due: new Date(c.due),
    last_review: c.last_review ? new Date(c.last_review) : undefined,
  }));
}

export async function saveDeck(deck: StudyCard[]): Promise<void> {
  await AsyncStorage.setItem(DECK_KEY, JSON.stringify(deck));
}
