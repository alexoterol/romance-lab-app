import type { DailyStat } from '../../types/progress';
import { diffDailyStats } from '../reconcile';

function stat(day: string, answered: number): DailyStat {
  return {
    day,
    exercisesAnswered: answered,
    exercisesCorrect: 0,
    secondsStudied: 0,
    lessonsCompleted: 0,
    xpEarned: 0,
  };
}

describe('diffDailyStats', () => {
  it('reports nothing when the aggregate matches the ledger', () => {
    const ledger = [stat('2026-03-10', 10), stat('2026-03-11', 4)];
    const stored = [stat('2026-03-10', 10), stat('2026-03-11', 4)];

    expect(diffDailyStats(ledger, stored)).toEqual([]);
  });

  it('flags a day the aggregate undercounts', () => {
    const discrepancies = diffDailyStats([stat('2026-03-10', 10)], [stat('2026-03-10', 6)]);

    expect(discrepancies).toEqual([
      { kind: 'day', subject: '2026-03-10', expected: 10, actual: 6 },
    ]);
  });

  it('flags a day the ledger has but the aggregate is missing entirely', () => {
    const discrepancies = diffDailyStats([stat('2026-03-10', 10)], []);

    expect(discrepancies).toEqual([
      { kind: 'day', subject: '2026-03-10', expected: 10, actual: 0 },
    ]);
  });

  it('flags counted activity with no session behind it', () => {
    // The more serious direction: the stats table claims a day the ledger
    // cannot account for, which is what a double-counted commit used to look
    // like.
    const discrepancies = diffDailyStats([], [stat('2026-03-10', 7)]);

    expect(discrepancies).toEqual([
      { kind: 'day', subject: '2026-03-10', expected: 0, actual: 7 },
    ]);
  });

  it('reports both directions in one pass', () => {
    const ledger = [stat('2026-03-10', 10), stat('2026-03-12', 5)];
    const stored = [stat('2026-03-10', 3), stat('2026-03-11', 9)];

    const discrepancies = diffDailyStats(ledger, stored);
    const subjects = discrepancies.map((d) => d.subject).sort();

    expect(subjects).toEqual(['2026-03-10', '2026-03-11', '2026-03-12']);
  });

  it('does not report days that appear in both and agree', () => {
    const ledger = [stat('2026-03-10', 10), stat('2026-03-11', 4)];
    const stored = [stat('2026-03-10', 10), stat('2026-03-11', 99)];

    const discrepancies = diffDailyStats(ledger, stored);

    expect(discrepancies).toHaveLength(1);
    expect(discrepancies[0]!.subject).toBe('2026-03-11');
  });
});
