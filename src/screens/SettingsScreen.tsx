import { LogOut, Moon, Monitor, Sun } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { InstallButton } from '@/components/InstallButton';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme, type Theme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';

const themes: Array<{ id: Theme; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export function SettingsScreen() {
  const { theme, setTheme } = useTheme();
  const { baseUrl, signOut } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  const host = (() => {
    try {
      return new URL(baseUrl).host;
    } catch {
      return baseUrl;
    }
  })();

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-accent">Preferences</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Settings</h1>
      </header>

      <section aria-labelledby="theme-title" className="rounded-2xl bg-surface p-4 shadow-card">
        <h2 id="theme-title" className="text-sm font-semibold text-ink">Appearance</h2>
        <div role="group" aria-label="Theme" className="mt-3 grid grid-cols-3 gap-2">
          {themes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={theme === item.id}
              onClick={() => setTheme(item.id)}
              className={`tap-target flex flex-col items-center justify-center gap-1 rounded-xl border text-xs font-medium ${
                theme === item.id
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-line text-muted hover:bg-bg'
              }`}
            >
              <item.icon size={17} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="install-title" className="rounded-2xl bg-surface p-4 shadow-card">
        <h2 id="install-title" className="text-sm font-semibold text-ink">Install</h2>
        <p className="mb-3 mt-1 text-xs text-muted">
          Install Paisa to open it from your home screen and use saved data offline.
        </p>
        <InstallButton />
      </section>

      <section aria-labelledby="connection-title" className="rounded-2xl bg-surface p-4 shadow-card">
        <h2 id="connection-title" className="text-sm font-semibold text-ink">Connection</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Server</dt>
            <dd className="truncate font-medium text-ink">{host}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Token</dt>
            <dd className="font-medium text-ink">Saved on this device</dd>
          </div>
        </dl>
        <div className="mt-4">
          {confirming ? (
            <div className="flex gap-2">
              <Button
                variant="danger"
                fullWidth
                onClick={() => {
                  void signOut().then(() => {
                    notify({ title: 'Disconnected', tone: 'success' });
                    navigate('/connect', { replace: true });
                  });
                }}
              >
                Confirm disconnect
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="danger" fullWidth onClick={() => setConfirming(true)}>
              <LogOut size={16} aria-hidden="true" />
              Disconnect
            </Button>
          )}
          <p className="mt-2 text-xs text-faint">
            Disconnecting removes the token and clears cached API responses from this browser.
          </p>
        </div>
      </section>

      <section aria-labelledby="about-title" className="rounded-2xl bg-surface p-4 shadow-card">
        <h2 id="about-title" className="text-sm font-semibold text-ink">About Paisa</h2>
        <p className="mt-1 text-xs text-muted">
          Version 0.1.0 · Amounts are stored in rupees on the server and handled as whole paise in the app. Dates are shown in IST.
        </p>
      </section>
    </div>
  );
}
