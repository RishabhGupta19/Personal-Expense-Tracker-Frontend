import { Download } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { useInstallPrompt } from '@/lib/hooks';

export function InstallButton() {
  const { canInstall, installed, install } = useInstallPrompt();

  if (installed) {
    return <p className="text-sm text-credit">Paisa is installed on this device.</p>;
  }

  return (
    <div>
      <Button
        variant="secondary"
        disabled={!canInstall}
        onClick={() => void install()}
      >
        <Download size={16} aria-hidden="true" />
        Install app
      </Button>
      {!canInstall ? (
        <p className="mt-2 text-xs text-muted">
          Use your browser menu, then “Add to Home screen”, to install Paisa.
        </p>
      ) : null}
    </div>
  );
}
