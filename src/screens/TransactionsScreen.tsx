import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { UNRESOLVED_ID, accountLabel } from '@/components/AccountPicker';import { MonthSwitcher } from '@/components/MonthSwitcher';
import { TransactionDetailSheet } from '@/components/TransactionDetailSheet';
import { TransactionRow } from '@/components/TransactionRow';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingList } from '@/components/ui/Feedback';
import { FieldLabel, Input, Select } from '@/components/ui/Field';
import { errorMessage } from '@/lib/api/client';
import type { AccountDTO, Direction, Transaction, TransactionStatus } from '@/lib/api/contracts';
import { toTransaction } from '@/lib/api/decode';
import { useAccounts, useTransactions } from '@/lib/api/queries';
import { currentMonthIST, formatDateIST, monthRange } from '@/lib/dates';
import { formatINR, sumPaise } from '@/lib/money';

export function TransactionsScreen() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Transaction | null>(null);
  const month = params.get('month') ?? currentMonthIST();
  const accountId = params.get('accountId') ?? '';
  const status = (params.get('status') as TransactionStatus | null) ?? '';
  const direction = (params.get('direction') as Direction | null) ?? '';
  const range = monthRange(month);

  const accountsQuery = useAccounts();
  const accounts: AccountDTO[] = accountsQuery.data ?? [];
  const transactions = useTransactions({
    ...range,
    ...(accountId ? { accountId } : {}),
    ...(status ? { status } : {}),
    ...(direction ? { direction } : {}),
  });

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const items = useMemo(() => {
    const decoded = transactions.data?.pages.flatMap((page) => page.items).map(toTransaction) ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return decoded;
    return decoded.filter(
      (item) =>
        item.counterparty.toLowerCase().includes(term) ||
        (item.note ?? '').toLowerCase().includes(term) ||
        (item.category ?? '').toLowerCase().includes(term),
    );
  }, [transactions.data, search]);

  const groups = useMemo(() => {
    const result: Array<{ dateIST: string; items: Transaction[] }> = [];
    for (const item of items) {
      const last = result[result.length - 1];
      if (last && last.dateIST === item.dateIST) last.items.push(item);
      else result.push({ dateIST: item.dateIST, items: [item] });
    }
    return result;
  }, [items]);

  if (transactions.isPending) return <LoadingList rows={6} />;

  if (transactions.isError) {
    return (
      <ErrorState
        message={errorMessage(transactions.error)}
        onRetry={() => void transactions.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-accent">Activity</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Transactions</h1>
      </header>

      <MonthSwitcher month={month} onChange={(value) => setFilter('month', value)} />

      <div className="relative">
        <Search size={17} className="absolute left-3 top-3.5 text-faint" aria-hidden="true" />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search loaded transactions"
          aria-label="Search transactions"
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-3 shadow-card">
        <div>
          <FieldLabel htmlFor="filter-account">Account</FieldLabel>
          <Select
            id="filter-account"
            value={accountId}
            onChange={(event) => setFilter('accountId', event.target.value)}
          >
            <option value="">All accounts</option>
            <option value={UNRESOLVED_ID}>Needs an account</option>
            {accounts.map((account) => (
              <option key={account._id} value={account._id}>
                {account.bank} · {account.last4}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <FieldLabel htmlFor="filter-status">Status</FieldLabel>
          <Select
            id="filter-status"
            value={status}
            onChange={(event) => setFilter('status', event.target.value)}
          >
            <option value="">Any status</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
          </Select>
        </div>
        <div className="col-span-2">
          <FieldLabel htmlFor="filter-direction">Direction</FieldLabel>
          <Select
            id="filter-direction"
            value={direction}
            onChange={(event) => setFilter('direction', event.target.value)}
          >
            <option value="">Money in and out</option>
            <option value="DEBIT">Spent</option>
            <option value="CREDIT">Received</option>
          </Select>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Try another month or clear a filter. New entries appear here as soon as they arrive."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setParams(new URLSearchParams({ month }), { replace: true });
                setSearch('');
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.dateIST} aria-label={`Transactions on ${formatDateIST(group.dateIST)}`}>
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-faint">
                  {formatDateIST(group.dateIST)}
                </h2>
                <span className="text-[11px] tabular-nums text-faint">
                  {group.items.length} · {formatINRTotal(group.items)}
                </span>
              </div>
              <ul className="space-y-2">
                {group.items.map((item) => (
                  <TransactionRow
                    key={item._id}
                    transaction={item}
                    accountLabel={accountLabel(accounts, item.accountId)}
                    onSelect={() => setSelected(item)}
                  />
                ))}
              </ul>
            </section>
          ))}
          <p className="flex items-center justify-center gap-1.5 text-xs text-faint">
            <SlidersHorizontal size={13} aria-hidden="true" />
            Showing {items.length} loaded transaction{items.length === 1 ? '' : 's'}
          </p>
          {transactions.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              loading={transactions.isFetchingNextPage}
              onClick={() => void transactions.fetchNextPage()}
            >
              Load more
            </Button>
          ) : null}
        </div>
      )}

      {selected ? (
        <TransactionDetailSheet
          key={selected._id}
          transaction={selected}
          accounts={accounts}
          open={Boolean(selected)}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      ) : null}
    </div>
  );
}

function formatINRTotal(items: readonly Transaction[]): string {
  const spent = sumPaise(items.filter((item) => item.direction === 'DEBIT').map((item) => item.amountPaise));
  return `−${formatINR(spent)}`;
}
