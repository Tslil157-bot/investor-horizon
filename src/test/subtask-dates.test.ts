import { describe, expect, it } from 'vitest';
import { rangeOverlaps, subtaskStart, validDateRange } from '@/lib/subtask-dates';

describe('section date ranges', () => {
  it('includes every day from November 12 through November 15, including both endpoints', () => {
    for (const day of ['12', '13', '14', '15']) {
      expect(rangeOverlaps('2026-11-12', '2026-11-15', `2026-11-${day}`, `2026-11-${day}`)).toBe(true);
    }
    expect(rangeOverlaps('2026-11-12', '2026-11-15', '2026-11-16', '2026-11-16')).toBe(false);
    expect(rangeOverlaps('2026-11-12', '2026-11-15', '2026-11-11', '2026-11-11')).toBe(false);
  });
  it('includes a cross-month section in both months', () => {
    expect(rangeOverlaps('2026-11-29', '2026-12-03', '2026-11-01', '2026-11-30')).toBe(true);
    expect(rangeOverlaps('2026-11-29', '2026-12-03', '2026-12-01', '2026-12-31')).toBe(true);
    expect(rangeOverlaps('2026-11-29', '2026-12-03', '2027-01-01', '2027-01-31')).toBe(false);
  });
  it('preserves single-day and undated sections', () => {
    expect(rangeOverlaps(undefined, '2026-11-12', '2026-11-12', '2026-11-12')).toBe(true);
    expect(rangeOverlaps(undefined, '2026-11-12', '2026-11-13', '2026-11-13')).toBe(false);
    expect(rangeOverlaps(undefined, undefined, '2026-11-01', '2026-11-30')).toBe(false);
  });
  it('rejects an end before the start', () => {
    expect(validDateRange('2026-11-15', '2026-11-12')).toBe(false);
    expect(validDateRange('2026-11-12', '2026-11-15')).toBe(true);
    expect(validDateRange('2026-11-12', '2026-11-12')).toBe(true);
  });
  it('uses the first day for chronological grouping', () => {
    expect(subtaskStart({ startDate: '2026-11-29', dueDate: '2026-12-03' })).toBe('2026-11-29');
    expect(subtaskStart({ dueDate: '2026-12-03' })).toBe('2026-12-03');
  });
});