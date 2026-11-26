import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { MonthSwitcher } from '@/components/MonthSwitcher';
import { TransactionDetailSheet } from '@/components/TransactionDetailSheet';
import { TransactionRow } from '@/components/TransactionRow';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingList, Skeleton } from '@/components/ui/Feedback';
import { errorMessage } from '@/lib/api/client';
import type { Transaction } from '@/lib/api/contracts';
import { toTransaction } from '@/lib/api/decode';
import { useAccounts, useSummary, useTransactions } from '@/lib/api/queries';
import { UNCATEGORIZED } from '@/lib/categories';
import { currentMonthIST, monthRange } from '@/lib/dates';
import { useReducedMotion } from '@/lib/hooks';
import { formatINR, formatINRCompact, rupeesToPaise } from '@/lib/money';

import { accountLabel } from '@/components/AccountPicker';

export function DashboardScreen() {
  const [month, setMonth] = useState(currentMonthIST);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const reducedMotion = useReducedMotion();
  const range = monthRange(month);

  const summary = useSummary(range);
  const transactions = useTransactions(range);
  const accounts = useAccounts();

  const items = transactions.data?.pages.flatMap((page) => page.items).map(toTransaction) ?? [];
  const chartData =
    summary.data?.byDay.map((day) => ({
      label: day.dateIST.slice(5),
      debit: day.debitPaise / 100,
      credit: day.creditPaise / 100,
    })) ?? [];
  const categories = [...(summary.data?.byCategory ?? [])]
    .sort((a, b) => b.totalPaise - a.totalPaise)
    .slice(0, 5);
  const maxCategory = categories[0]?.totalPaise ?? 1;

  if (summary.isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-7 w-40" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <LoadingList rows={3} />
      </div>
    );
  }

  if (summary.isError || transactions.isError) {
    return (
      <ErrorState
        message={errorMessage(summary.error ?? transactions.error)}
        onRetry={() => {
          void summary.refetch();
          void transactions.refetch();
        }}
      />
    );
  }

  const noData =
    items.length === 0 &&
    (summary.data?.totalDebitPaise ?? 0) === 0 &&
    (summary.data?.totalCreditPaise ?? 0) === 0;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-accent">Overview</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Paisa</h1>
        </div>
        <Link
          to="/add"
          className="tap-target inline-flex items-center gap-1 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-ink"
        >
          <Plus size={16} aria-hidden="true" />
          Add
        </Link>
      </header>

      <MonthSwitcher month={month} onChange={setMonth} />

      {(summary.data?.unresolvedCount ?? 0) > 0 ? (
        <Link
          to="/transactions?accountId=unresolved"
          className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-ink"
        >
          <AlertCircle size={18} aria-hidden="true" className="shrink-0 text-amber-700 dark:text-amber-300" />
          <span className="flex-1">
            {summary.data?.unresolvedCount} transaction
            {summary.data?.unresolvedCount === 1 ? ' needs' : 's need'} an account
          </span>
          <ArrowRight size={16} aria-hidden="true" className="text-accent" />
        </Link>
      ) : null}

      <section aria-label="Monthly totals" className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-muted">Spent</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-debit">
            {formatINRCompact(summary.data?.totalDebitPaise ?? 0)}
          </p>
        </div>
        <div className="rounded-2xl bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-muted">Received</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-credit">
            {formatINRCompact(summary.data?.totalCreditPaise ?? 0)}
          </p>
        </div>
      </section>

      {noData ? (
        <EmptyState
          title="Nothing for this month yet"
          description="Add an expense by hand, or forward a bank SMS to get started."
          action={
            <Link
              to="/add"
              className="tap-target inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink"
            >
              <Plus size={16} aria-hidden="true" />
              Add a transaction
            </Link>
          }
        />
      ) : (
        <>
          <section aria-labelledby="spend-chart-title" className="rounded-2xl bg-surface p-4 shadow-card">
            <h2 id="spend-chart-title" className="mb-3 text-sm font-semibold text-ink">
              Daily activity
            </h2>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={10} stroke="var(--faint)" />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={10}
                    stroke="var(--faint)"
                    tickFormatter={(value: number) => formatINRCompact(rupeesToPaise(value))}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatINR(rupeesToPaise(Number(value))),
                      name === 'debit' ? 'Spent' : 'Received',
                    ]}
                    contentStyle={{
                      background: 'var(--elevated)',
                      border: '1px solid var(--line)',
                      borderRadius: '0.75rem',
                      color: 'var(--ink)',
                      fontSize: '0.75rem',
                    }}
                  />
                  <Bar dataKey="debit" fill="var(--debit)" radius={[4, 4, 0, 0]} isAnimationActive={!reducedMotion} />
                  <Bar dataKey="credit" fill="var(--credit)" radius={[4, 4, 0, 0]} isAnimationActive={!reducedMotion} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {categories.length > 0 ? (
            <section aria-labelledby="categories-title" className="rounded-2xl bg-surface p-4 shadow-card">
              <h2 id="categories-title" className="mb-3 text-sm font-semibold text-ink">
                Top categories
              </h2>
              <ul className="space-y-3">
                {categories.map((row) => (
                  <li key={row.category}>
                    <div className="mb-1 flex justify-between gap-2 text-xs">
                      <span className="truncate text-muted">
                        {row.category === 'Uncategorized' ? UNCATEGORIZED : row.category}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-ink">
                        {formatINRCompact(row.totalPaise)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-bg">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${Math.max(4, (row.totalPaise / maxCategory) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="recent-title">
            <div className="mb-2 flex items-center justify-between">
              <h2 id="recent-title" className="text-sm font-semibold text-ink">
                Recent activity
              </h2>
              <Link to="/transactions" className="text-xs font-semibold text-accent hover:underline">
                See all
              </Link>
            </div>
            <ul className="space-y-2">
              {items.slice(0, 5).map((item) => (
                <TransactionRow
                  key={item._id}
                  transaction={item}
                  accountLabel={accountLabel(accounts.data ?? [], item.accountId)}
                  onSelect={() => setSelected(item)}
                />
              ))}
            </ul>
          </section>
        </>
      )}

      {selected ? (
        <TransactionDetailSheet
          key={selected._id}
          transaction={selected}
          accounts={accounts.data ?? []}
          open={Boolean(selected)}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        />
      ) : null}

      {transactions.hasNextPage ? (
        <Button variant="ghost" fullWidth onClick={() => void transactions.fetchNextPage()}>
          Load more
        </Button>
      ) : null}
    </div>
  );
}
