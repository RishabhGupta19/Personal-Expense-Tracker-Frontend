import { ArrowDownLeft, ArrowUpRight, CircleDashed } from 'lucide-react';

import { UNCATEGORIZED } from '@/lib/categories';
import type { Direction, Transaction } from '@/lib/api/contracts';
import { formatTimestamp } from '@/lib/dates';
import { formatSignedINR } from '@/lib/money';
import { cn } from '@/lib/cn';

export function Amount({
  paise,
  direction,
  className,
}: {
  paise: number;
  direction: Direction;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'tabular-nums font-semibold',
        direction === 'DEBIT' ? 'text-debit' : 'text-credit',
        className,
      )}
    >
      {formatSignedINR(paise, direction)}
    </span>
  );
}

export function DirectionIcon({ direction }: { direction: Direction }) {
  const Icon = direction === 'DEBIT' ? ArrowUpRight : ArrowDownLeft;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid h-10 w-10 place-items-center rounded-full',
        direction === 'DEBIT' ? 'bg-debit/10 text-debit' : 'bg-credit/10 text-credit',
      )}
    >
      <Icon size={18} />
    </span>
  );
}

export function TransactionRow({
  transaction,
  onSelect,
  accountLabel,
}: {
  transaction: Transaction;
  onSelect: () => void;
  accountLabel?: string;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`${transaction.counterparty || 'Unknown payee'}, ${formatSignedINR(transaction.amountPaise, transaction.direction)}, ${formatTimestamp(transaction.ts, transaction.tsPrecision)}`}
        className="tap-target flex w-full items-center gap-3 rounded-xl bg-surface p-3.5 text-left shadow-card transition-colors hover:bg-elevated"
      >
        <DirectionIcon direction={transaction.direction} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-ink">
              {transaction.counterparty || 'Unknown payee'}
            </span>
            {transaction.status === 'PENDING' ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                <CircleDashed size={10} aria-hidden="true" />
                Pending
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted">
            {transaction.category ?? UNCATEGORIZED}
            {accountLabel ? ` · ${accountLabel}` : ''}
            {transaction.accountId === null ? ' · Needs account' : ''}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <Amount paise={transaction.amountPaise} direction={transaction.direction} className="block text-sm" />
          <span className="mt-0.5 block text-[11px] text-faint">
            {formatTimestamp(transaction.ts, transaction.tsPrecision)}
          </span>
        </span>
      </button>
    </li>
  );
}
