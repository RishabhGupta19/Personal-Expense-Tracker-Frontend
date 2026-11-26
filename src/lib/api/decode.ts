import type { SummaryDTO, Summary, TransactionDTO, Transaction } from './contracts';
import { rupeesToPaise } from '../money';

/** Convert a wire DTO into the paise-based UI model exactly once. */
export function toTransaction(dto: TransactionDTO): Transaction {
  const { amountRupees, balanceAfterRupees, ...rest } = dto;
  return {
    ...rest,
    amountPaise: rupeesToPaise(amountRupees),
    balanceAfterPaise:
      balanceAfterRupees === null ? null : rupeesToPaise(balanceAfterRupees),
  };
}

export function toSummary(dto: SummaryDTO): Summary {
  return {
    totalDebitPaise: rupeesToPaise(dto.totalDebitRupees),
    totalCreditPaise: rupeesToPaise(dto.totalCreditRupees),
    byCategory: dto.byCategory.map((row) => ({
      category: row.category,
      totalPaise: rupeesToPaise(row.totalRupees),
    })),
    byDay: dto.byDay.map((row) => ({
      dateIST: row.dateIST,
      debitPaise: rupeesToPaise(row.debitRupees),
      creditPaise: rupeesToPaise(row.creditRupees),
    })),
    unresolvedCount: dto.unresolvedCount,
  };
}
