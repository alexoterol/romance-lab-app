import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validateTopic } from "../src/core/contentLoader";
import { buildDeckFromTopic } from "../src/core/deck";
import { State } from "../src/core/srs";
import type { GrammarTopic } from "../src/core/types";

describe("buildDeckFromTopic", () => {
  const raw = JSON.parse(
    readFileSync(join(import.meta.dirname, "..", "content", "topics", "01-nouns-gender.json"), "utf-8")
  );
  const topic = validateTopic(raw) as GrammarTopic;

  it("creates one comparative card per vocab item and per grammar row", () => {
    const deck = buildDeckFromTopic(topic, new Date("2026-01-01"));
    expect(deck).toHaveLength(topic.vocabCards.length + topic.comparisonTable.length);
  });

  it("every card starts new and due immediately", () => {
    const deck = buildDeckFromTopic(topic, new Date("2026-01-01"));
    for (const card of deck) {
      expect(card.state).toBe(State.New);
      expect(card.language).toBe("all");
    }
  });

  it("card ids are unique across the deck", () => {
    const deck = buildDeckFromTopic(topic);
    const ids = new Set(deck.map((c) => c.id));
    expect(ids.size).toBe(deck.length);
  });
});
