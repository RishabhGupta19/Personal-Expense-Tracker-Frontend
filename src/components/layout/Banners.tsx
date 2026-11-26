import { ArrowDownUp, WifiOff } from 'lucide-react';

export function OfflineBanner() {
  return (
    <div
      role="status"
      className="flex items-center gap-2 bg-amber-500/15 px-4 py-2 text-xs font-medium text-amber-800 dark:text-amber-200"
    >
      <WifiOff size={15} aria-hidden="true" />
      Offline — showing saved data. Adding and editing are disabled.
    </div>
  );
}

export function UpdateBanner({ onReload }: { onReload: () => void }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 bg-accent/10 px-4 py-2 text-xs text-ink"
    >
      <ArrowDownUp size={15} aria-hidden="true" className="text-accent" />
      <span className="flex-1">A new version of Paisa is ready.</span>
      <button
        type="button"
        onClick={onReload}
        className="tap-target rounded-lg px-2 font-semibold text-accent underline-offset-2 hover:underline"
      >
        Update
      </button>
    </div>
  );
}
