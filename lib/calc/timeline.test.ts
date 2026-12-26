import { describe, expect, it } from 'vitest';
import { buildTimeline, filterTimeline } from './timeline';

describe('buildTimeline', () => {
  it('returns an empty list when there are no snapshots', () => {
    expect(buildTimeline([])).toEqual([]);
  });

  it('interpolates missing days between snapshots', () => {
    const points = buildTimeline([
      {
        date: '2026-01-01',
        totalValueCzk: 100_000,
        investedCzk: 90_000,
        totalDepositsCzk: 90_000,
        totalPplCzk: 10_000,
      },
      {
        date: '2026-01-03',
        totalValueCzk: 110_000,
        investedCzk: 90_000,
        totalDepositsCzk: 90_000,
        totalPplCzk: 20_000,
      },
    ]);

    expect(points.map((p) => p.date)).toEqual(['2026-01-01', '2026-01-02', '2026-01-03']);
    expect(points[1]?.source).toBe('interpolated');
    expect(points[1]?.totalValueCzk).toBeCloseTo(105_000);
    expect(points[0]?.source).toBe('snapshot');
    expect(points[2]?.source).toBe('snapshot');
  });
});

describe('filterTimeline', () => {
  it('keeps the last point of each month when bucketing', () => {
    const points = buildTimeline([
      {
        date: '2026-01-10',
        totalValueCzk: 100_000,
        investedCzk: 90_000,
        totalDepositsCzk: 90_000,
        totalPplCzk: 10_000,
      },
      {
        date: '2026-02-10',
        totalValueCzk: 120_000,
        investedCzk: 100_000,
        totalDepositsCzk: 100_000,
        totalPplCzk: 20_000,
      },
    ]);

    const monthly = filterTimeline(points, { bucket: 'month' });
    expect(monthly).toHaveLength(2);
    expect(monthly[0]?.date).toBe('2026-01-31');
    expect(monthly[1]?.date).toBe('2026-02-10');
    expect(monthly[1]?.totalValueCzk).toBe(120_000);
  });
});
