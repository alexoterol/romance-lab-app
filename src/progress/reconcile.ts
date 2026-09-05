/**
 * Ledger reconciliation.
 *
 * XP and the daily-stats table are *derived* aggregates: every value in them
 * should be reproducible by summing the study-session ledger. That is the
 * whole point of keeping a ledger, and it is only worth anything if the
 * derivation is actually checked.
 *
 * This module recomputes the aggregates from the ledger and reports any
 * disagreement. Drift shouldn't happen now that commits are atomic, but it
 * can still arrive from outside the commit path — a restore from an old
 * backup, a partially-applied migration, a future bug — and silent wrong
 * numbers are worse than visible ones.
 */

import { ledgerRepo } from '../db/ledger';
import { kvRepo, statsRepo } from '../db/repositories';
import type { DailyStat } from '../types/progress';

export interface LedgerDiscrepancy {
  kind: 'xp' | 'day';
  /** `xp`, or the date key for a day mismatch. */
  subject: string;
  expected: number;
  actual: number;
}

export interface ReconciliationReport {
  sessionCount: number;
  /** XP implied by the ledger. */
  ledgerXp: number;
  /** XP currently stored in the counter. */
  storedXp: number;
  discrepancies: LedgerDiscrepancy[];
  get balanced(): boolean;
}

function buildReport(params: {
  sessionCount: number;
  ledgerXp: number;
  storedXp: number;
  discrepancies: LedgerDiscrepancy[];
}): ReconciliationReport {
  return {
    ...params,
    get balanced() {
      return this.discrepancies.length === 0;
    },
  };
}

/** Compare the ledger's own totals against a set of daily stats. */
export function diffDailyStats(
  expected: DailyStat[],
  actual: DailyStat[],
): LedgerDiscrepancy[] {
  const actualByDay = new Map(actual.map((stat) => [stat.day, stat]));
  const discrepancies: LedgerDiscrepancy[] = [];

  for (const stat of expected) {
    const found = actualByDay.get(stat.day);
    if (!found) {
      discrepancies.push({
        kind: 'day',
        subject: stat.day,
        expected: stat.exercisesAnswered,
        actual: 0,
      });
      continue;
    }
    if (found.exercisesAnswered !== stat.exercisesAnswered) {
      discrepancies.push({
        kind: 'day',
        subject: stat.day,
        expected: stat.exercisesAnswered,
        actual: found.exercisesAnswered,
      });
    }
    actualByDay.delete(stat.day);
  }

  // Anything left over is a day the stats table claims but the ledger can't
  // account for — the more serious direction, since it means counted activity
  // with no session behind it.
  for (const orphan of actualByDay.values()) {
    discrepancies.push({
      kind: 'day',
      subject: orphan.day,
      expected: 0,
      actual: orphan.exercisesAnswered,
    });
  }

  return discrepancies;
}

/** Audit the derived aggregates against the ledger. Read-only. */
export async function reconcileLedger(): Promise<ReconciliationReport> {
  const [totals, sessionCount, expectedDaily, actualDaily, storedXp] = await Promise.all([
    ledgerRepo.totals(),
    ledgerRepo.count(),
    ledgerRepo.dailyTotals(),
    statsRepo.all(),
    kvRepo.getXp(),
  ]);

  const discrepancies = diffDailyStats(expectedDaily, actualDaily);

  if (totals.xp !== storedXp) {
    discrepancies.unshift({
      kind: 'xp',
      subject: 'xp',
      expected: totals.xp,
      actual: storedXp,
    });
  }

  return buildReport({
    sessionCount,
    ledgerXp: totals.xp,
    storedXp,
    discrepancies,
  });
}

/**
 * Rebuild the derived aggregates from the ledger.
 *
 * The ledger wins by definition — it is the only place a session is recorded
 * once and only once. Nothing in the ledger is modified or deleted.
 */
export async function repairFromLedger(): Promise<ReconciliationReport> {
  await ledgerRepo.rebuildDerivedTotals();
  return reconcileLedger();
}

/** Routine maintenance: bound the attempt log. Safe to call at startup. */
export async function pruneHistory(now: number = Date.now()): Promise<number> {
  return ledgerRepo.pruneAttemptLog(now);
}
