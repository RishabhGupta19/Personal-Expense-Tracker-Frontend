import { http, HttpResponse } from 'msw';

import type { AccountDTO, TransactionDTO } from '@/lib/api/contracts';

export const API = 'https://expense-tracker-automated.onrender.com';

export const SBI_ID = '65f000000000000000000001';
export const UCO_ID = '65f000000000000000000002';

export const accounts: AccountDTO[] = [
  { _id: SBI_ID, bank: 'SBI', last4: '3183', nickname: 'Salary account' },
  { _id: UCO_ID, bank: 'UCO', last4: '7309', nickname: 'Savings' },
];

function transaction(overrides: Partial<TransactionDTO> & { _id: string }): TransactionDTO {
  return {
    accountId: SBI_ID,
    amountRupees: 100,
    direction: 'DEBIT',
    counterparty: 'Tea stall',
    counterpartyVpa: null,
    ts: '2026-11-23T10:15:00.000Z',
    tsPrecision: 'EXACT',
    dateIST: '2026-11-23',
    utr: null,
    balanceAfterRupees: null,
    channel: 'UPI',
    status: 'CONFIRMED',
    category: null,
    note: null,
    sources: [{ type: 'SMS', at: '2026-11-23T10:15:00.000Z' }],
    ...overrides,
  };
}

export let transactions: TransactionDTO[] = [
  transaction({ _id: '65f000000000000000000011' }),
  transaction({
    _id: '65f000000000000000000012',
    counterparty: 'Salary',
    direction: 'CREDIT',
    amountRupees: 50000,
    category: 'Salary',
    dateIST: '2026-11-24',
    ts: '2026-11-24T04:00:00.000Z',
  }),
  transaction({
    _id: '65f000000000000000000013',
    accountId: null,
    counterparty: 'Unknown merchant',
    amountRupees: 19.99,
    dateIST: '2026-11-25',
    ts: '2026-11-25T02:30:00.000Z',
    status: 'PENDING',
  }),
];

export function resetState(): void {
  transactions = [
    transaction({ _id: '65f000000000000000000011' }),
    transaction({
      _id: '65f000000000000000000012',
      counterparty: 'Salary',
      direction: 'CREDIT',
      amountRupees: 50000,
      category: 'Salary',
      dateIST: '2026-11-24',
      ts: '2026-11-24T04:00:00.000Z',
    }),
    transaction({
      _id: '65f000000000000000000013',
      accountId: null,
      counterparty: 'Unknown merchant',
      amountRupees: 19.99,
      dateIST: '2026-11-25',
      ts: '2026-11-25T02:30:00.000Z',
      status: 'PENDING',
    }),
  ];
}

function summary() {
  const debitPaise = transactions
    .filter((item) => item.direction === 'DEBIT')
    .reduce((sum, item) => sum + Math.round(item.amountRupees * 100), 0);
  const creditPaise = transactions
    .filter((item) => item.direction === 'CREDIT')
    .reduce((sum, item) => sum + Math.round(item.amountRupees * 100), 0);
  return {
    totalDebitRupees: debitPaise / 100,
    totalCreditRupees: creditPaise / 100,
    byCategory: [
      { category: 'Salary', totalRupees: 500 },
      { category: 'Uncategorized', totalRupees: debitPaise / 100 - 500 },
    ].filter((row) => row.totalRupees > 0),
    byDay: [{ dateIST: '2026-11-23', debitRupees: 100, creditRupees: 0 }],
    unresolvedCount: transactions.filter((item) => item.accountId === null).length,
  };
}

function matchesFilters(item: TransactionDTO, url: URL): boolean {
  const accountId = url.searchParams.get('accountId');
  if (accountId === 'unresolved' && item.accountId !== null) return false;
  if (accountId && accountId !== 'unresolved' && item.accountId !== accountId) return false;
  const status = url.searchParams.get('status');
  if (status && item.status !== status) return false;
  const direction = url.searchParams.get('direction');
  if (direction && item.direction !== direction) return false;
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (from && item.dateIST < from) return false;
  if (to && item.dateIST > to) return false;
  return true;
}

export const handlers = [
  http.get(`${API}/api/accounts`, () => HttpResponse.json(accounts)),
  http.post(`${API}/api/accounts`, async ({ request }) => {
    const body = (await request.json()) as Record<string, string>;
    return HttpResponse.json(
      {
        _id: '65f000000000000000000099',
        bank: body.bank,
        last4: body.last4,
        nickname: body.nickname ?? '',
      },
      { status: 201 },
    );
  }),
  http.get(`${API}/api/transactions/summary`, ({ request }) => {
    const url = new URL(request.url);
    const filtered = transactions.filter((item) => matchesFilters(item, url));
    const debit = filtered
      .filter((item) => item.direction === 'DEBIT')
      .reduce((sum, item) => sum + Math.round(item.amountRupees * 100), 0);
    const credit = filtered
      .filter((item) => item.direction === 'CREDIT')
      .reduce((sum, item) => sum + Math.round(item.amountRupees * 100), 0);
    return HttpResponse.json({
      ...summary(),
      totalDebitRupees: debit / 100,
      totalCreditRupees: credit / 100,
      unresolvedCount: filtered.filter((item) => item.accountId === null).length,
    });
  }),
  http.get(`${API}/api/transactions`, ({ request }) => {
    const url = new URL(request.url);
    const items = transactions.filter((item) => matchesFilters(item, url));
    return HttpResponse.json({ items, nextCursor: null });
  }),
  http.post(`${API}/api/transactions`, async ({ request }) => {
    const body = (await request.json()) as Partial<TransactionDTO>;
    const created = transaction({
      _id: '65f0000000000000000000ff',
      ...body,
    });
    return HttpResponse.json(created, { status: 201 });
  }),
  http.patch(`${API}/api/transactions/:id`, async ({ request, params }) => {
    const body = (await request.json()) as Partial<TransactionDTO>;
    const id = String(params.id);
    const current = transactions.find((item) => item._id === id);
    if (!current) {
      return HttpResponse.json(
        { error: { code: 'TRANSACTION_NOT_FOUND', message: 'Transaction not found' } },
        { status: 404 },
      );
    }
    Object.assign(current, body);
    return HttpResponse.json(current);
  }),
];
