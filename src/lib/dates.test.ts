import { describe, expect, it } from 'vitest';

import {
  currentMonthIST,
  dateISTFromTimestamp,
  formatDateIST,
  formatTimestamp,
  istInputToISO,
  monthRange,
  shiftMonth,
} from '@/lib/dates';

describe('IST dates', () => {
  it('uses IST, not UTC, for the calendar day', () => {
    expect(dateISTFromTimestamp('2026-11-23T18:45:00.000Z')).toBe('2026-11-24');
    expect(dateISTFromTimestamp('2026-11-23T01:00:00.000Z')).toBe('2026-11-23');
  });

  it('never shows a time for DATE_ONLY transactions', () => {
    const label = formatTimestamp('2026-11-24T00:00:00.000Z', 'DATE_ONLY');
    expect(label).toBe(formatDateIST('2026-11-24'));
    expect(label).not.toMatch(/AM|PM/);
  });

  it('builds inclusive month ranges', () => {
    expect(monthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(monthRange('2024-02')).toEqual({ from: '2024-02-01', to: '2024-02-29' });
  });

  it('shifts months across year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });

  it('converts IST wall time back to an ISO instant', () => {
    expect(istInputToISO('2026-11-24T00:15')).toBe('2026-11-23T18:45:00.000Z');
    expect(istInputToISO('bad')).toBeNull();
  });

  it('uses the current IST month', () => {
    expect(currentMonthIST()).toMatch(/^\d{4}-\d{2}$/);
  });
});
