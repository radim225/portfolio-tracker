import { describe, expect, it } from 'vitest';
import { formatCzk, formatDate, formatPct, formatPnl } from './format';

describe('format helpers', () => {
  it('formats CZK amounts with cs-CZ grouping and rounds to whole crowns', () => {
    expect(formatCzk(125000)).toMatch(/125\s?000/);
    expect(formatCzk(125000.6)).toMatch(/125\s?001/);
  });

  it('formats percentages from already-scaled values', () => {
    expect(formatPct(12.5)).toMatch(/12,5/);
  });

  it('prefixes P&L with a sign and marks direction', () => {
    expect(formatPnl(1500)).toEqual({ text: expect.stringMatching(/^\+/), positive: true });
    expect(formatPnl(-200).positive).toBe(false);
  });

  it('formats date-only strings without shifting the calendar day', () => {
    expect(formatDate('2026-03-15')).toMatch(/15/);
    expect(formatDate('2026-03-15')).toMatch(/2026/);
  });
});
