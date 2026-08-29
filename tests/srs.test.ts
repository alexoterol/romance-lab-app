import { describe, it, expect } from "vitest";
import { newStudyCard, gradeCard, getDueCards, reviewSummary, retrievability, Rating, State } from "../src/core/srs";
import type { StudyCard } from "../src/core/srs";

describe("SRS engine (FSRS-backed)", () => {
  it("creates a new card in the New state, due immediately", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const card = newStudyCard("c1", "vocab_book", "es", now);
    expect(card.state).toBe(State.New);
    expect(card.reps).toBe(0);
    expect(card.due.getTime()).toBeLessThanOrEqual(now.getTime());
  });

  it("pushes the due date into the future after a Good rating", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const card = newStudyCard("c1", "vocab_book", "es", now);
    const reviewed = gradeCard(card, Rating.Good, now);
    expect(reviewed.reps).toBe(1);
    expect(reviewed.due.getTime()).toBeGreaterThan(now.getTime());
    expect(reviewed.state).not.toBe(State.New);
  });

  it("schedules a shorter interval after Again than after Easy", () => {
    const now = new Date("2026-01-01T00:00:00Z");

    // Build up a couple of successful reviews so the card is out of the
    // "learning" phase and into long-interval "review" state, where the
    // Again-vs-Easy gap is easiest to observe.
    let againCard = newStudyCard("again", "vocab_x", "fr", now);
    let easyCard = newStudyCard("easy", "vocab_x", "fr", now);
    for (const day of [0, 1, 3, 7]) {
      const reviewDate = new Date(now.getTime() + day * 86_400_000);
      againCard = gradeCard(againCard, Rating.Good, reviewDate);
      easyCard = gradeCard(easyCard, Rating.Good, reviewDate);
    }

    const decisionPoint = new Date(now.getTime() + 20 * 86_400_000);
    const afterAgain = gradeCard(againCard, Rating.Again, decisionPoint);
    const afterEasy = gradeCard(easyCard, Rating.Easy, decisionPoint);

    const againIntervalDays = (afterAgain.due.getTime() - decisionPoint.getTime()) / 86_400_000;
    const easyIntervalDays = (afterEasy.due.getTime() - decisionPoint.getTime()) / 86_400_000;

    expect(afterAgain.lapses).toBe(1);
    expect(easyIntervalDays).toBeGreaterThan(againIntervalDays);
  });

  it("computes a due-today queue sorted oldest-due-first", () => {
    const now = new Date("2026-01-10T00:00:00Z");
    const overdue = newStudyCard("a", "x", "es", new Date("2026-01-05T00:00:00Z"));
    const dueToday = newStudyCard("b", "y", "es", new Date("2026-01-10T00:00:00Z"));
    const future = { ...newStudyCard("c", "z", "es", now), due: new Date("2026-02-01T00:00:00Z") };

    const queue = getDueCards([future, dueToday, overdue], now);
    expect(queue.map((c: StudyCard) => c.id)).toEqual(["a", "b"]);
  });

  it("summarizes the review queue by state", () => {
    const now = new Date("2026-01-10T00:00:00Z");
    const fresh = newStudyCard("a", "x", "es", now);
    const summary = reviewSummary([fresh], now);
    expect(summary.dueCount).toBe(1);
    expect(summary.newCount).toBe(1);
  });

  it("estimates retrievability between 0 and 1", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const card = gradeCard(newStudyCard("c1", "vocab_book", "es", now), Rating.Good, now);
    const laterR = retrievability(card, new Date(now.getTime() + 5 * 86_400_000));
    expect(laterR).toBeGreaterThanOrEqual(0);
    expect(laterR).toBeLessThanOrEqual(1);
  });
});
