import type { ReactNode } from 'react';

import { useRegisterSW } from 'virtual:pwa-register/react';

import { useOnlineStatus } from '@/lib/hooks';

import { OfflineBanner, UpdateBanner } from './Banners';
import { BottomNav } from './BottomNav';

export function AppShell({ children }: { children: ReactNode }) {
  const online = useOnlineStatus();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col bg-bg shadow-card">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      {!online ? <OfflineBanner /> : null}
      {needRefresh ? <UpdateBanner onReload={() => void updateServiceWorker(true)} /> : null}
      <main id="main" className="flex-1 px-4 pb-28 pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
