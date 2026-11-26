import type { TsPrecision } from './api/contracts';

export const IST_TIME_ZONE = 'Asia/Kolkata';

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  month: 'long',
  year: 'numeric',
});

/** `YYYY-MM-DD` (already IST) -> a readable date, without timezone drift. */
export function formatDateIST(dateIST: string): string {
  return dateFormatter.format(new Date(`${dateIST}T12:00:00+05:30`));
}

export function formatTimeIST(ts: string): string {
  return timeFormatter.format(new Date(ts));
}

/** DATE_ONLY means the bank gave no time: never show a fabricated one. */
export function formatTimestamp(ts: string, precision: TsPrecision): string {
  const istDay = dateISTFromTimestamp(ts);
  if (precision === 'DATE_ONLY') return formatDateIST(istDay);
  return `${formatDateIST(istDay)}, ${formatTimeIST(ts)}`;
}

export function dateISTFromTimestamp(ts: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(ts));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function todayIST(): string {
  return dateISTFromTimestamp(new Date().toISOString());
}

export function monthOfDate(dateIST: string): string {
  return dateIST.slice(0, 7);
}

export function currentMonthIST(): string {
  return todayIST().slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const [year = 2026, number = 1] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, number - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Inclusive IST date range for an API `from`/`to` filter. */
export function monthRange(month: string): { from: string; to: string } {
  const [year = 2026, number = 1] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return {
    from: `${month}-01`,
    to: `${month}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function formatMonth(month: string): string {
  return monthFormatter.format(new Date(`${month}-01T12:00:00+05:30`));
}

export function formatMonthShort(month: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIME_ZONE,
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${month}-01T12:00:00+05:30`));
}

/** A local datetime-local value for "now" in IST, for manual entries. */
export function nowInputIST(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

/** datetime-local (IST wall time) -> ISO instant with +05:30 offset. */
export function istInputToISO(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
