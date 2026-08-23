/**
 * Achievement definitions and evaluation.
 *
 * Achievements are pure functions of a snapshot, so they can be re-evaluated
 * after any session without tracking bespoke counters. Adding one means adding
 * a row here; unlocking is idempotent at the database level.
 */

import type { LanguageCode } from '../types/content';
import type { MasteryLevel } from '../types/progress';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  /** lucide-react-native icon name. */
  icon: string;
  test: (snapshot: AchievementSnapshot) => boolean;
}

export interface AchievementSnapshot {
  lessonsCompleted: number;
  unitsMastered: number;
  perfectLessons: number;
  currentStreak: number;
  longestStreak: number;
  level: number;
  sentencesMastered: number;
  /** Languages the learner has answered at least one exercise correctly in. */
  languagesPracticed: LanguageCode[];
  totalMinutesStudied: number;
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'first_lesson',
    title: 'First Steps',
    description: 'Finish your first lesson.',
    icon: 'footprints',
    test: (s) => s.lessonsCompleted >= 1,
  },
  {
    id: 'flawless',
    title: 'Flawless',
    description: 'Finish a lesson without a single mistake.',
    icon: 'sparkles',
    test: (s) => s.perfectLessons >= 1,
  },
  {
    id: 'streak_7',
    title: 'Seven Days',
    description: 'Study seven days in a row.',
    icon: 'flame',
    test: (s) => s.longestStreak >= 7,
  },
  {
    id: 'streak_30',
    title: 'A Month In',
    description: 'Reach a thirty-day streak.',
    icon: 'calendar-check',
    test: (s) => s.longestStreak >= 30,
  },
  {
    id: 'unit_mastered',
    title: 'Chapter Closed',
    description: 'Master every lesson in a unit.',
    icon: 'book-check',
    test: (s) => s.unitsMastered >= 1,
  },
  {
    id: 'polyglot',
    title: 'All Four',
    description: 'Answer correctly in Spanish, Portuguese, Italian and French.',
    icon: 'languages',
    test: (s) => s.languagesPracticed.length >= 4,
  },
  {
    id: 'hundred_sentences',
    title: 'Hundred Club',
    description: 'Hold a hundred sentences in long-term review.',
    icon: 'library',
    test: (s) => s.sentencesMastered >= 100,
  },
  {
    id: 'level_5',
    title: 'Level Five',
    description: 'Reach level five.',
    icon: 'trending-up',
    test: (s) => s.level >= 5,
  },
  {
    id: 'ten_hours',
    title: 'Ten Hours Deep',
    description: 'Study for ten hours in total.',
    icon: 'hourglass',
    test: (s) => s.totalMinutesStudied >= 600,
  },
];

export const achievementsById = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

/** Ids that the snapshot satisfies. Filtering already-held ones is the caller's job. */
export function evaluateAchievements(snapshot: AchievementSnapshot): string[] {
  return ACHIEVEMENTS.filter((achievement) => achievement.test(snapshot)).map((a) => a.id);
}

/** A unit counts as mastered only when every lesson in it is mastered. */
export function unitsMasteredCount(
  units: { id: string; lessons: { id: string }[] }[],
  masteryByLesson: Map<string, MasteryLevel>,
): number {
  return units.filter(
    (unit) =>
      unit.lessons.length > 0 &&
      unit.lessons.every((lesson) => masteryByLesson.get(lesson.id) === 'mastered'),
  ).length;
}
