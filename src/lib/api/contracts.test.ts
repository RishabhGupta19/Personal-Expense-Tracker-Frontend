import { describe, expect, it } from 'vitest';

import {
  accountsSchema,
  summarySchema,
  transactionListSchema,
  transactionSchema,
} from '@/lib/api/contracts';
import { toSummary, toTransaction } from '@/lib/api/decode';

const dto = {
  _id: '65f000000000000000000011',
  accountId: null,
  amountRupees: 19.99,
  direction: 'DEBIT' as const,
  counterparty: 'Tea stall',
  counterpartyVpa: null,
  ts: '2026-11-23T10:15:00.000Z',
  tsPrecision: 'EXACT' as const,
  dateIST: '2026-11-23',
  utr: null,
  balanceAfterRupees: 1234.56,
  channel: 'UPI' as const,
  status: 'PENDING' as const,
  category: null,
  note: null,
  sources: [{ type: 'SMS' as const, at: '2026-11-23T10:15:00.000Z' }],
};

describe('API contracts', () => {
  it('parses the transaction DTO exactly as the backend returns it', () => {
    expect(transactionSchema.parse(dto)).toEqual(dto);
    expect(transactionListSchema.parse({ items: [dto], nextCursor: null })).toEqual({
      items: [dto],
      nextCursor: null,
    });
  });

  it('rejects a DTO with internal fields missing', () => {
    const { sources: _sources, ...missing } = dto;
    expect(transactionSchema.safeParse(missing).success).toBe(false);
  });

  it('parses accounts and summaries', () => {
    expect(
      accountsSchema.parse([
        { _id: '65f000000000000000000001', bank: 'SBI', last4: '3183', nickname: '' },
      ]),
    ).toHaveLength(1);
    expect(
      summarySchema.parse({
        totalDebitRupees: 19.99,
        totalCreditRupees: 0,
        byCategory: [],
        byDay: [],
        unresolvedCount: 1,
      }),
    ).toMatchObject({ unresolvedCount: 1 });
  });

  it('converts rupee wire values to paise once', () => {
    expect(toTransaction(dto)).toMatchObject({
      amountPaise: 1999,
      balanceAfterPaise: 123456,
    });
    expect(toTransaction(dto)).not.toHaveProperty('amountRupees');
    expect(
      toSummary({
        totalDebitRupees: 19.99,
        totalCreditRupees: 0,
        byCategory: [{ category: 'Uncategorized', totalRupees: 19.99 }],
        byDay: [{ dateIST: '2026-11-23', debitRupees: 19.99, creditRupees: 0 }],
        unresolvedCount: 1,
      }),
    ).toMatchObject({
      totalDebitPaise: 1999,
      byCategory: [{ totalPaise: 1999 }],
      byDay: [{ debitPaise: 1999 }],
    });
  });
});
