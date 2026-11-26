import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Plus, ReceiptText, Settings2, WalletCards } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
}

const items: NavItem[] = [
  { to: '/', label: 'Home', icon: LayoutDashboard },
  { to: '/transactions', label: 'Activity', icon: ReceiptText },
  { to: '/add', label: 'Add', icon: Plus, primary: true },
  { to: '/accounts', label: 'Accounts', icon: WalletCards },
  { to: '/settings', label: 'Settings', icon: Settings2 },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md border-t border-line bg-surface/95 backdrop-blur safe-bottom"
    >
      <ul className="grid grid-cols-5 px-2">
        {items.map((item) => (
          <li key={item.to} className="flex justify-center">
            <NavLink
              to={item.to}
              end={item.to === '/'}
              aria-label={item.label}
              className={({ isActive }) =>
                cn(
                  'tap-target flex min-w-16 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-medium',
                  isActive ? 'text-accent' : 'text-muted hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-7 w-9 place-items-center rounded-full',
                      item.primary && !isActive && 'bg-accent text-accent-ink',
                      isActive && !item.primary && 'bg-accent/10',
                    )}
                  >
                    <item.icon size={19} aria-hidden="true" />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
