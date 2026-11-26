import { describe, expect, it } from 'vitest';

import {
  formatINR,
  formatINRCompact,
  formatSignedINR,
  parseRupeesInput,
  paiseToRupees,
  rupeesToPaise,
  sumPaise,
} from '@/lib/money';

describe('money', () => {
  it.each([
    ['19.99', 1999],
    ['0.07', 7],
    ['₹ 1,234.56', 123456],
    ['100', 10000],
    ['1.1', 110],
  ])('parses %s into integer paise', (input, expected) => {
    expect(parseRupeesInput(input)).toBe(expected);
  });

  it.each(['', 'abc', '1.234', '-5', '0', '1e5'])('rejects %s', (input) => {
    expect(parseRupeesInput(input)).toBeNull();
  });

  it('converts rupees from the API without float drift', () => {
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise(0.07)).toBe(7);
    expect(rupeesToPaise(1234.56)).toBe(123456);
    expect(paiseToRupees(1999)).toBe(19.99);
  });

  it('sums only integer paise', () => {
    expect(sumPaise([1999, 7, 10])).toBe(2016);
  });

  it('formats in Indian English with INR', () => {
    expect(formatINR(123456)).toBe('₹1,234.56');
    expect(formatINRCompact(5000000)).toBe('₹50,000');
    expect(formatSignedINR(1999, 'DEBIT')).toBe('−₹19.99');
    expect(formatSignedINR(1999, 'CREDIT')).toBe('+₹19.99');
  });
});
