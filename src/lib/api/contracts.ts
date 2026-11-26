import { z } from 'zod';

/**
 * Wire contracts for the Express API at repo root. These schemas mirror the
 * DTOs returned by `src/routes/*` exactly. The API speaks rupees; the UI
 * converts to integer paise once, at the boundary (see `toTransaction`).
 */

export const BANKS = ['SBI', 'UCO'] as const;
export const DIRECTIONS = ['DEBIT', 'CREDIT'] as const;
export const CHANNELS = ['UPI', 'IMPS', 'NEFT', 'RTGS', 'ATM', 'CARD', 'OTHER'] as const;
export const STATUSES = ['PENDING', 'CONFIRMED'] as const;
export const TS_PRECISIONS = ['EXACT', 'DATE_ONLY'] as const;
export const SOURCE_TYPES = ['SMS', 'STATEMENT', 'MANUAL'] as const;

export type Bank = (typeof BANKS)[number];
export type Direction = (typeof DIRECTIONS)[number];
export type Channel = (typeof CHANNELS)[number];
export type TransactionStatus = (typeof STATUSES)[number];
export type TsPrecision = (typeof TS_PRECISIONS)[number];
export type SourceType = (typeof SOURCE_TYPES)[number];

const idSchema = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');
const dateISTSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid IST date');

export const accountSchema = z.object({
  _id: idSchema,
  bank: z.enum(BANKS),
  last4: z.string().regex(/^\d{4}$/),
  nickname: z.string(),
});
export type AccountDTO = z.infer<typeof accountSchema>;
export const accountsSchema = z.array(accountSchema);

export const createAccountSchema = z.object({
  bank: z.enum(BANKS),
  last4: z.string().regex(/^\d{4}$/, 'Enter exactly 4 digits'),
  nickname: z.string().trim().max(80),
  smsSenderIds: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
});
export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const transactionSchema = z.object({
  _id: idSchema,
  accountId: idSchema.nullable(),
  amountRupees: z.number().positive(),
  direction: z.enum(DIRECTIONS),
  counterparty: z.string(),
  counterpartyVpa: z.string().nullable(),
  ts: z.string(),
  tsPrecision: z.enum(TS_PRECISIONS),
  dateIST: dateISTSchema,
  utr: z.string().nullable(),
  balanceAfterRupees: z.number().nullable(),
  channel: z.enum(CHANNELS),
  status: z.enum(STATUSES),
  category: z.string().nullable(),
  note: z.string().nullable(),
  sources: z.array(z.object({ type: z.enum(SOURCE_TYPES), at: z.string() })),
});
export type TransactionDTO = z.infer<typeof transactionSchema>;

export const transactionListSchema = z.object({
  items: z.array(transactionSchema),
  nextCursor: z.string().nullable(),
});
export type TransactionListDTO = z.infer<typeof transactionListSchema>;

export const summarySchema = z.object({
  totalDebitRupees: z.number(),
  totalCreditRupees: z.number(),
  byCategory: z.array(
    z.object({ category: z.string(), totalRupees: z.number() }),
  ),
  byDay: z.array(
    z.object({
      dateIST: dateISTSchema,
      debitRupees: z.number(),
      creditRupees: z.number(),
    }),
  ),
  unresolvedCount: z.number().int().nonnegative(),
});
export type SummaryDTO = z.infer<typeof summarySchema>;

export const errorSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
export type ApiErrorDTO = z.infer<typeof errorSchema>;

export interface TransactionPatch {
  category?: string | null;
  note?: string | null;
  accountId?: string | null;
}

export const manualTransactionSchema = z.object({
  accountId: idSchema.nullable(),
  amountRupees: z.number().positive(),
  direction: z.enum(DIRECTIONS),
  counterparty: z.string().trim().min(1).max(300),
  ts: z.string(),
  category: z.string().trim().min(1).max(80).nullable().optional(),
  note: z.string().trim().max(1000).nullable().optional(),
});
export type ManualTransactionInput = z.infer<typeof manualTransactionSchema>;

export interface Transaction extends Omit<TransactionDTO, 'amountRupees' | 'balanceAfterRupees'> {
  /** Integer paise — the only representation used for UI arithmetic. */
  amountPaise: number;
  balanceAfterPaise: number | null;
}

export interface Summary extends Omit<
  SummaryDTO,
  'totalDebitRupees' | 'totalCreditRupees' | 'byCategory' | 'byDay'
> {
  totalDebitPaise: number;
  totalCreditPaise: number;
  byCategory: Array<{ category: string; totalPaise: number }>;
  byDay: Array<{ dateIST: string; debitPaise: number; creditPaise: number }>;
}

export interface TransactionFilters {
  from?: string;
  to?: string;
  accountId?: string;
  status?: TransactionStatus;
  direction?: Direction;
}

export interface SummaryFilters {
  from?: string;
  to?: string;
  accountId?: string;
}
