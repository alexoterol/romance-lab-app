import { MS_PER_DAY, dayKey, dayKeyToTimestamp, daysBetween, startOfStudyDay } from '../time';

describe('dayKey', () => {
  it('rolls over at midnight by default', () => {
    expect(dayKey(new Date(2026, 2, 10, 23, 59).getTime())).toBe('2026-03-10');
    expect(dayKey(new Date(2026, 2, 11, 0, 1).getTime())).toBe('2026-03-11');
  });

  it('honours a 4am rollover so late-night study counts as the previous day', () => {
    const rollover = 4 * 60;
    expect(dayKey(new Date(2026, 2, 11, 1, 0).getTime(), rollover)).toBe('2026-03-10');
    expect(dayKey(new Date(2026, 2, 11, 9, 0).getTime(), rollover)).toBe('2026-03-11');
  });

  it('pads single-digit months and days', () => {
    expect(dayKey(new Date(2026, 0, 5, 12, 0).getTime())).toBe('2026-01-05');
  });
});

describe('startOfStudyDay', () => {
  it('returns local midnight', () => {
    const start = startOfStudyDay(new Date(2026, 2, 10, 14, 30).getTime());
    const date = new Date(start);
    expect(date.getHours()).toBe(0);
    expect(date.getMinutes()).toBe(0);
    expect(date.getDate()).toBe(10);
  });

  it('is idempotent', () => {
    const first = startOfStudyDay(new Date(2026, 2, 10, 14, 30).getTime());
    expect(startOfStudyDay(first)).toBe(first);
  });
});

describe('daysBetween', () => {
  it('counts whole days forward and backward', () => {
    expect(daysBetween('2026-03-10', '2026-03-13')).toBe(3);
    expect(daysBetween('2026-03-10', '2026-03-10')).toBe(0);
    expect(daysBetween('2026-03-13', '2026-03-10')).toBe(-3);
  });

  it('handles month and year boundaries', () => {
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1);
    expect(daysBetween('2025-12-31', '2026-01-01')).toBe(1);
  });

  it('is unaffected by a daylight-saving transition', () => {
    // US DST begins 2026-03-08. Dividing raw milliseconds would give 30.958
    // here and round the wrong way for some ranges.
    expect(daysBetween('2026-03-01', '2026-03-31')).toBe(30);
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
  });
});

describe('dayKeyToTimestamp', () => {
  it('round-trips with dayKey', () => {
    for (const key of ['2026-01-05', '2026-03-10', '2026-12-31']) {
      expect(dayKey(dayKeyToTimestamp(key))).toBe(key);
    }
  });
});

describe('MS_PER_DAY', () => {
  it('is a nominal 24 hours', () => {
    expect(MS_PER_DAY).toBe(86_400_000);
  });
});
