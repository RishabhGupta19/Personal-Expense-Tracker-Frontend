import { Plus, WalletCards } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, LoadingList } from '@/components/ui/Feedback';
import { FieldLabel, Input, Select } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { errorMessage } from '@/lib/api/client';
import type { Bank } from '@/lib/api/contracts';
import { useAccounts, useCreateAccount } from '@/lib/api/queries';
import { useOnlineStatus } from '@/lib/hooks';
import { useToast } from '@/providers/ToastProvider';

export function AccountsScreen() {
  const online = useOnlineStatus();
  const { notify } = useToast();
  const accounts = useAccounts();
  const create = useCreateAccount();
  const [open, setOpen] = useState(false);
  const [bank, setBank] = useState<Bank>('SBI');
  const [last4, setLast4] = useState('');
  const [nickname, setNickname] = useState('');
  const [senderIds, setSenderIds] = useState('');
  const [formError, setFormError] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (!/^\d{4}$/.test(last4.trim())) {
      setFormError('Enter exactly the last four digits.');
      return;
    }
    create.mutate(
      {
        bank,
        last4: last4.trim(),
        nickname: nickname.trim(),
        ...(senderIds.trim()
          ? { smsSenderIds: senderIds.split(',').map((id) => id.trim()).filter(Boolean) }
          : {}),
      },
      {
        onSuccess: () => {
          notify({ title: 'Account added', tone: 'success' });
          setOpen(false);
          setLast4('');
          setNickname('');
          setSenderIds('');
        },
        onError: (error) => setFormError(errorMessage(error)),
      },
    );
  };

  if (accounts.isPending) return <LoadingList rows={3} />;

  if (accounts.isError) {
    return (
      <ErrorState
        message={errorMessage(accounts.error)}
        onRetry={() => void accounts.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-accent">Setup</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Accounts</h1>
        </div>
        <Button onClick={() => setOpen(true)} disabled={!online} aria-label="Add an account">
          <Plus size={17} aria-hidden="true" />
          Add
        </Button>
      </header>

      {accounts.data?.length === 0 ? (
        <EmptyState
          title="No accounts yet"
          description="Add the accounts you want Paisa to match against bank alerts. Only the last four digits are stored."
          action={<Button onClick={() => setOpen(true)} disabled={!online}>Add an account</Button>}
        />
      ) : (
        <ul className="space-y-2" aria-label="Your accounts">
          {accounts.data?.map((account) => (
            <li
              key={account._id}
              className="flex items-center gap-3 rounded-xl bg-surface p-4 shadow-card"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-accent">
                <WalletCards size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">
                  {account.bank} ···· {account.last4}
                </span>
                <span className="block truncate text-xs text-muted">
                  {account.nickname || 'No nickname'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-faint">
        Add the SMS sender IDs shown in your bank alerts so the server can tell which account a message belongs to.
      </p>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Add an account"
        description="Only the bank and last four digits are stored."
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="account-bank">Bank</FieldLabel>
            <Select id="account-bank" value={bank} onChange={(event) => setBank(event.target.value as Bank)}>
              <option value="SBI">SBI</option>
              <option value="UCO">UCO</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="account-last4">Last 4 digits</FieldLabel>
            <Input
              id="account-last4"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={last4}
              onChange={(event) => setLast4(event.target.value.replace(/\D/g, ''))}
              placeholder="3183"
            />
          </div>
          <div>
            <FieldLabel htmlFor="account-nickname">Nickname</FieldLabel>
            <Input
              id="account-nickname"
              maxLength={80}
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="Optional"
            />
          </div>
          <div>
            <FieldLabel htmlFor="account-senders" hint="comma separated">SMS sender IDs</FieldLabel>
            <Input
              id="account-senders"
              value={senderIds}
              onChange={(event) => setSenderIds(event.target.value)}
              placeholder="AX-SBIUPI-S, AX-SBIINB"
            />
          </div>
          {formError ? <p role="alert" className="text-sm text-danger">{formError}</p> : null}
          <Button type="submit" fullWidth loading={create.isPending} disabled={!online}>
            Save account
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
