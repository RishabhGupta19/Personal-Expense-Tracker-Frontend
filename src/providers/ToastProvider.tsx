import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

type Tone = 'default' | 'success' | 'error';

interface Notice {
  id: number;
  title: string;
  description?: string;
  tone: Tone;
}

interface ToastValue {
  notify: (notice: { title: string; description?: string; tone?: Tone }) => void;
}

const ToastContext = createContext<ToastValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);

  const notify = useCallback<ToastValue['notify']>((notice) => {
    setNotices((current) => [
      ...current.slice(-3),
      { id: Date.now() + Math.random(), tone: 'default', ...notice },
    ]);
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={4000}>
        {children}
        {notices.map((notice) => (
          <ToastPrimitive.Root
            key={notice.id}
            open
            onOpenChange={(open) => {
              if (!open) {
                setNotices((current) => current.filter((item) => item.id !== notice.id));
              }
            }}
            className={cn(
              'animate-toast-in rounded-xl border border-line bg-elevated p-4 shadow-card',
              notice.tone === 'error' && 'border-danger/40',
            )}
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <ToastPrimitive.Title className="text-sm font-semibold text-ink">
                  {notice.title}
                </ToastPrimitive.Title>
                {notice.description ? (
                  <ToastPrimitive.Description className="mt-1 text-sm text-muted">
                    {notice.description}
                  </ToastPrimitive.Description>
                ) : null}
              </div>
              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="tap-target -mr-2 -mt-2 grid place-items-center rounded-lg text-muted hover:bg-bg"
              >
                <X size={18} aria-hidden="true" />
              </ToastPrimitive.Close>
            </div>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed inset-x-0 bottom-24 z-[60] mx-auto flex w-full max-w-md flex-col gap-2 px-4 outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
