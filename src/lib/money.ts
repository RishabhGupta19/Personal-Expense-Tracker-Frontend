import type { Direction } from './api/contracts';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrCompactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Rupees from the API -> integer paise. All UI arithmetic uses paise. */
export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees)) return 0;
  return Math.round(rupees * 100);
}

/** Only for display or when sending a value back to the API. */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}

export function formatINR(paise: number): string {
  return inrFormatter.format(paiseToRupees(paise));
}

export function formatINRCompact(paise: number): string {
  return inrCompactFormatter.format(paiseToRupees(paise));
}

export function formatSignedINR(paise: number, direction: Direction): string {
  const prefix = direction === 'DEBIT' ? '−' : '+';
  return `${prefix}${formatINR(paise)}`;
}

/**
 * Parse an amount typed by the user into integer paise.
 * Returns null for anything that is not a positive amount with <= 2 decimals.
 */
export function parseRupeesInput(input: string): number | null {
  const value = input.trim().replace(/^₹\s*/, '').replace(/,\s*/g, '');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole = '0', fraction = ''] = value.split('.');
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(paise) && paise > 0 ? paise : null;
}

export function formatRupeesInput(paise: number): string {
  return (paise / 100).toFixed(2);
}

/** Sum integer paise without ever introducing a float. */
export function sumPaise(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
