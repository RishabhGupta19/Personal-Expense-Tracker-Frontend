import { KeyRound, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/Feedback';
import { FieldLabel, Input } from '@/components/ui/Field';
import { apiRequest, errorMessage } from '@/lib/api/client';
import { accountsSchema } from '@/lib/api/contracts';
import { getBaseUrl } from '@/lib/api/storage';
import { useOnlineStatus } from '@/lib/hooks';
import { useAuth } from '@/providers/AuthProvider';

export function ConnectScreen() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const online = useOnlineStatus();
  const [token, setToken] = useState('');
  const [baseUrl, setBaseUrl] = useState(getBaseUrl);
  const [showToken, setShowToken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const connect = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Enter your API token to continue.');
      return;
    }
    setBusy(true);
    try {
      const url = baseUrl.trim().replace(/\/+$/, '') || getBaseUrl();
      // Validate before storing anything. The token is only ever sent in a header.
      await apiRequest({
        path: '/api/accounts',
        token: token.trim(),
        baseUrl: url,
      }).then((data) => accountsSchema.parse(data));
      signIn(token, url);
      navigate('/', { replace: true });
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent text-3xl font-bold text-accent-ink">
          ₹
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Paisa</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          A private home for your expenses. Connect with your API token to begin.
        </p>
      </div>

      <form onSubmit={(event) => void connect(event)} className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div>
          <FieldLabel htmlFor="api-token">API token</FieldLabel>
          <div className="relative">
            <Input
              id="api-token"
              type={showToken ? 'text' : 'password'}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Paste your token"
              className="pr-20"
              aria-describedby="token-help"
            />
            <button
              type="button"
              onClick={() => setShowToken((value) => !value)}
              className="tap-target absolute right-1 top-0.5 rounded-lg px-2 text-xs font-semibold text-accent"
            >
              {showToken ? 'Hide' : 'Show'}
            </button>
          </div>
          <p id="token-help" className="mt-1.5 text-xs text-faint">
            Stored on this device only. Never shared in a link or log.
          </p>
        </div>

        <div>
          <FieldLabel htmlFor="api-url">Server</FieldLabel>
          <Input
            id="api-url"
            type="url"
            inputMode="url"
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
            placeholder="https://…"
          />
        </div>

        {!online ? (
          <p role="status" className="text-sm text-muted">
            You are offline. Reconnect to sign in.
          </p>
        ) : null}

        {error ? <ErrorState title="Could not connect" message={error} /> : null}

        <Button type="submit" fullWidth loading={busy} disabled={!online}>
          <KeyRound size={17} aria-hidden="true" />
          Connect
        </Button>
      </form>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-faint">
        <LockKeyhole size={13} aria-hidden="true" />
        Your data stays between this device and your server.
      </p>
    </main>
  );
}
