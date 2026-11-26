import { FileText, HandCoins, MessageSquareText, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { AccountPicker, UNRESOLVED_ID } from '@/components/AccountPicker';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { FieldLabel, Input, Select, Textarea } from '@/components/ui/Field';
import { errorMessage } from '@/lib/api/client';
import {
  CATEGORIES,
} from '@/lib/categories';
import {
  manualTransactionSchema,
  type Direction,
} from '@/lib/api/contracts';
import { useAccounts, useCreateTransaction } from '@/lib/api/queries';
import { istInputToISO, nowInputIST } from '@/lib/dates';
import { useOnlineStatus } from '@/lib/hooks';
import { parseRupeesInput } from '@/lib/money';
import { useToast } from '@/providers/ToastProvider';

type Tab = 'manual' | 'statement' | 'sms';

const tabs: Array<{ id: Tab; label: string; icon: typeof Plus }> = [
  { id: 'manual', label: 'Manual', icon: HandCoins },
  { id: 'statement', label: 'Statement', icon: FileText },
  { id: 'sms', label: 'SMS', icon: MessageSquareText },
];

export function AddScreen() {
  const [tab, setTab] = useState<Tab>('manual');
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const { notify } = useToast();
  const accountsQuery = useAccounts();
  const accounts = accountsQuery.data ?? [];
  const create = useCreateTransaction();

  const [amount, setAmount] = useState('');
  const [direction, setDirection] = useState<Direction>('DEBIT');
  const [accountId, setAccountId] = useState(UNRESOLVED_ID);
  const [when, setWhen] = useState(nowInputIST);
  const [counterparty, setCounterparty] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [validationError, setValidationError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError('');

    const paise = parseRupeesInput(amount);
    if (paise === null) {
      setValidationError('Enter a positive amount with at most two decimal places.');
      return;
    }
    const ts = istInputToISO(when);
    if (!ts) {
      setValidationError('Choose a valid date and time.');
      return;
    }

    const parsed = manualTransactionSchema.safeParse({
      accountId: accountId === UNRESOLVED_ID ? null : accountId,
      amountRupees: paise / 100,
      direction,
      counterparty: counterparty.trim(),
      ts,
      ...(category ? { category } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Check the form and try again.');
      return;
    }

    create.mutate(parsed.data, {
      onSuccess: () => {
        notify({ title: 'Transaction added', tone: 'success' });
        navigate('/transactions');
      },
      onError: (error) => {
        notify({ title: 'Could not add transaction', description: errorMessage(error), tone: 'error' });
      },
    });
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-accent">Add</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Record an expense</h1>
      </header>

      <div role="tablist" aria-label="Ways to add a transaction" className="grid grid-cols-3 gap-1 rounded-xl bg-surface p-1 shadow-card">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`tap-target flex flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold ${
              tab === item.id ? 'bg-accent text-accent-ink' : 'text-muted hover:bg-bg'
            }`}
          >
            <item.icon size={17} aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'manual' ? (
        <section role="tabpanel" id="panel-manual" aria-labelledby="tab-manual">
          <form onSubmit={(event) => void submit(event)} className="space-y-4 rounded-2xl bg-surface p-4 shadow-card">
            <div>
              <FieldLabel htmlFor="manual-amount">Amount</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted">₹</span>
                <Input
                  id="manual-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.00"
                  className="pl-8 text-lg tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="manual-direction">Type</FieldLabel>
                <Select
                  id="manual-direction"
                  value={direction}
                  onChange={(event) => setDirection(event.target.value as Direction)}
                >
                  <option value="DEBIT">Spent</option>
                  <option value="CREDIT">Received</option>
                </Select>
              </div>
              <div>
                <FieldLabel htmlFor="manual-when" hint="IST">Date & time</FieldLabel>
                <Input
                  id="manual-when"
                  type="datetime-local"
                  value={when}
                  onChange={(event) => setWhen(event.target.value)}
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="manual-counterparty">Paid to / received from</FieldLabel>
              <Input
                id="manual-counterparty"
                value={counterparty}
                maxLength={300}
                onChange={(event) => setCounterparty(event.target.value)}
                placeholder="e.g. Tea stall"
              />
            </div>

            <AccountPicker
              id="manual-account"
              value={accountId}
              onChange={setAccountId}
              accounts={accounts}
            />

            <div>
              <FieldLabel htmlFor="manual-category">Category</FieldLabel>
              <Select
                id="manual-category"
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

            <div>
              <FieldLabel htmlFor="manual-note">Note</FieldLabel>
              <Textarea
                id="manual-note"
                value={note}
                maxLength={1000}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Optional"
              />
            </div>

            {validationError ? (
              <p role="alert" className="text-sm text-danger">{validationError}</p>
            ) : null}
            {!online ? (
              <p role="status" className="text-sm text-muted">
                You are offline. Adding a transaction is disabled until you reconnect.
              </p>
            ) : null}

            <Button type="submit" fullWidth loading={create.isPending} disabled={!online}>
              <Plus size={17} aria-hidden="true" />
              Add transaction
            </Button>
          </form>
        </section>
      ) : null}

      {tab === 'statement' ? (
        <section role="tabpanel" id="panel-statement" aria-labelledby="tab-statement">
          <EmptyState
            title="Statement import"
            description="PDF upload is paused until the bank-specific parser is verified with masked statements. Your manual entries and SMS imports are unaffected."
          />
        </section>
      ) : null}

      {tab === 'sms' ? (
        <section role="tabpanel" id="panel-sms" aria-labelledby="tab-sms" className="space-y-3">
          <div className="rounded-2xl bg-surface p-4 text-sm text-muted shadow-card">
            <p>
              Paisa reads bank SMS alerts on the server. Forward alerts from your phone to the ingest
              webhook to create pending transactions automatically.
            </p>
            <p className="mt-3 font-mono text-xs text-ink">
              POST &lt;your-server&gt;/api/ingest/sms
            </p>
            <p className="mt-2 text-xs">
              The bearer token is the same one you used to connect this app. Keep it out of links and screenshots.
            </p>
          </div>
          <EmptyState
            title="Matching happens automatically"
            description="An SMS-only transaction stays pending until a statement confirms it. You can still add a category right away."
          />
        </section>
      ) : null}
    </div>
  );
}
