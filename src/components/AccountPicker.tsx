import type { AccountDTO } from '@/lib/api/contracts';
import { FieldLabel, Select } from '@/components/ui/Field';

export const UNRESOLVED_ID = 'unresolved';

export function AccountPicker({
  id,
  value,
  onChange,
  accounts,
  allowUnresolved = true,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  accounts: readonly AccountDTO[];
  allowUnresolved?: boolean;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id}>Account</FieldLabel>
      <Select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {allowUnresolved ? <option value={UNRESOLVED_ID}>Needs an account</option> : null}
        {accounts.map((account) => (
          <option key={account._id} value={account._id}>
            {account.bank} · {account.last4}
            {account.nickname ? ` — ${account.nickname}` : ''}
          </option>
        ))}
      </Select>
    </div>
  );
}

export function accountLabel(accounts: readonly AccountDTO[], id: string | null): string {
  if (id === null) return 'Needs an account';
  const account = accounts.find((item) => item._id === id);
  return account ? `${account.bank} · ${account.last4}` : 'Unknown account';
}
