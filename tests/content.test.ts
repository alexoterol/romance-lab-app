import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validateTopic, validateTopics, sortByPrerequisites, ContentValidationError } from "../src/core/contentLoader";
import type { GrammarTopic } from "../src/core/types";

function loadFixture(filename: string): unknown {
  const raw = readFileSync(join(import.meta.dirname, "..", "content", "topics", filename), "utf-8");
  return JSON.parse(raw);
}

describe("content validation", () => {
  it("accepts the real Chapter 1 (Gender of Nouns) content file", () => {
    const raw = loadFixture("01-nouns-gender.json");
    const topic = validateTopic(raw);
    expect(topic.id).toBe("topic_01_nouns_gender");
    expect(topic.comparisonTable.length).toBeGreaterThanOrEqual(6);
    expect(topic.vocabCards.length).toBeGreaterThanOrEqual(6);
  });

  it("every comparison row has all four languages plus an English gloss", () => {
    const topic = validateTopic(loadFixture("01-nouns-gender.json")) as GrammarTopic;
    for (const row of topic.comparisonTable) {
      for (const lang of ["es", "pt", "it", "fr"] as const) {
        expect(row.rule[lang], `${row.id}.rule.${lang}`).toBeTruthy();
        expect(row.example[lang], `${row.id}.example.${lang}`).toBeTruthy();
      }
      expect(row.example.enNatural).toBeTruthy();
    }
  });

  it("rejects a topic missing a translation", () => {
    const broken = {
      id: "bad_topic",
      title: "Broken",
      cefr: "A1",
      comparisonTable: [
        {
          id: "row1",
          concept: "x",
          rule: { es: "x", pt: "x", it: "x" /* fr missing */ },
          example: { es: "x", pt: "x", it: "x", fr: "x", enNatural: "x" },
        },
      ],
      vocabCards: [],
      exercises: [],
      culturalNotes: [],
    };
    expect(() => validateTopic(broken)).toThrow(ContentValidationError);
  });

  it("validates a batch of topics at once", () => {
    const topics = validateTopics([loadFixture("01-nouns-gender.json")]);
    expect(topics).toHaveLength(1);
  });

  it("orders topics so prerequisites come first", () => {
    const a: GrammarTopic = { ...baseTopic("a"), prerequisites: [] };
    const b: GrammarTopic = { ...baseTopic("b"), prerequisites: ["a"] };
    const c: GrammarTopic = { ...baseTopic("c"), prerequisites: ["b"] };
    const ordered = sortByPrerequisites([c, a, b]);
    expect(ordered.map((t: GrammarTopic) => t.id)).toEqual(["a", "b", "c"]);
  });

  it("detects circular prerequisites", () => {
    const a: GrammarTopic = { ...baseTopic("a"), prerequisites: ["b"] };
    const b: GrammarTopic = { ...baseTopic("b"), prerequisites: ["a"] };
    expect(() => sortByPrerequisites([a, b])).toThrow(ContentValidationError);
  });
});

function baseTopic(id: string): GrammarTopic {
  return {
    id,
    chapterNumber: 1,
    title: id,
    cefr: "A1",
    introduction: "",
    prerequisites: [],
    comparisonTable: [
      {
        id: `${id}_row`,
        concept: "x",
        rule: { es: "x", pt: "x", it: "x", fr: "x" },
        example: { es: "x", pt: "x", it: "x", fr: "x", enLiteral: "x", enNatural: "x" },
      },
    ],
    vocabCards: [],
    exercises: [],
    culturalNotes: [],
  };
}
