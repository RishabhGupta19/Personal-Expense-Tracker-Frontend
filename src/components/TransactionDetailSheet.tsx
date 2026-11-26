import { useState } from 'react';

import { CATEGORIES } from '@/lib/categories';
import { errorMessage } from '@/lib/api/client';
import type { AccountDTO, Transaction, TransactionPatch } from '@/lib/api/contracts';
import { useUpdateTransaction } from '@/lib/api/queries';
import { formatTimestamp } from '@/lib/dates';
import { useOnlineStatus } from '@/lib/hooks';
import { formatINR } from '@/lib/money';
import { useToast } from '@/providers/ToastProvider';

import { AccountPicker, UNRESOLVED_ID, accountLabel } from './AccountPicker';
import { Amount } from './TransactionRow';
import { Button } from './ui/Button';
import { FieldLabel, Select, Textarea } from './ui/Field';
import { Sheet } from './ui/Sheet';

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="max-w-[60%] break-words text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

export function TransactionDetailSheet({
  transaction,
  accounts,
  open,
  onOpenChange,
}: {
  transaction: Transaction;
  accounts: readonly AccountDTO[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const online = useOnlineStatus();
  const { notify } = useToast();
  const update = useUpdateTransaction();
  const [category, setCategory] = useState(transaction.category ?? '');
  const [note, setNote] = useState(transaction.note ?? '');
  const [accountId, setAccountId] = useState(transaction.accountId ?? UNRESOLVED_ID);

  const save = () => {
    const patch: TransactionPatch = {};
    const nextCategory = category || null;
    const nextNote = note.trim() || null;
    const nextAccount = accountId === UNRESOLVED_ID ? null : accountId;

    if (nextCategory !== transaction.category) patch.category = nextCategory;
    if (nextNote !== transaction.note) patch.note = nextNote;
    if (nextAccount !== transaction.accountId) patch.accountId = nextAccount;

    if (Object.keys(patch).length === 0) {
      onOpenChange(false);
      return;
    }

    update.mutate(
      { id: transaction._id, patch },
      {
        onSuccess: () => {
          notify({ title: 'Transaction updated', tone: 'success' });
          onOpenChange(false);
        },
        onError: (error) => {
          notify({ title: 'Could not save changes', description: errorMessage(error), tone: 'error' });
        },
      },
    );
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Transaction details"
      description={formatTimestamp(transaction.ts, transaction.tsPrecision)}
    >
      <div className="flex items-center justify-between rounded-xl bg-bg p-4">
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">
            {transaction.counterparty || 'Unknown payee'}
          </p>
          <p className="text-xs text-muted">
            {transaction.channel} · {transaction.status === 'PENDING' ? 'Pending' : 'Confirmed'}
          </p>
        </div>
        <Amount
          paise={transaction.amountPaise}
          direction={transaction.direction}
          className="text-lg"
        />
      </div>

      <dl className="mt-4 divide-y divide-line rounded-xl border border-line px-3">
        <Detail label="Date" value={formatTimestamp(transaction.ts, transaction.tsPrecision)} />
        <Detail label="Account" value={accountLabel(accounts, transaction.accountId)} />
        {transaction.utr ? <Detail label="UTR" value={transaction.utr} /> : null}
        {transaction.balanceAfterPaise !== null ? (
          <Detail label="Balance after" value={formatINR(transaction.balanceAfterPaise)} />
        ) : null}
        <Detail
          label="Source"
          value={transaction.sources.map((source) => source.type).join(', ') || 'Unknown'}
        />
      </dl>

      <div className="mt-5 space-y-4">
        <div>
          <FieldLabel htmlFor="detail-category">Category</FieldLabel>
          <Select
            id="detail-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Uncategorized</option>
            {CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </div>

        <AccountPicker
          id="detail-account"
          value={accountId}
          onChange={setAccountId}
          accounts={accounts}
        />

        <div>
          <FieldLabel htmlFor="detail-note">Note</FieldLabel>
          <Textarea
            id="detail-note"
            value={note}
            maxLength={1000}
            placeholder="Optional note"
            onChange={(event) => setNote(event.target.value)}
          />
        </div>

        {!online ? (
          <p role="status" className="text-sm text-muted">
            You are offline. Changes are disabled until you reconnect.
          </p>
        ) : null}

        <Button fullWidth onClick={save} disabled={!online} loading={update.isPending}>
          Save changes
        </Button>
      </div>
    </Sheet>
  );
}
