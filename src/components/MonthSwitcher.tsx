import { ChevronLeft, ChevronRight } from 'lucide-react';

import { currentMonthIST, formatMonth, shiftMonth } from '@/lib/dates';

export function MonthSwitcher({
  month,
  onChange,
}: {
  month: string;
  onChange: (month: string) => void;
}) {
  const isCurrent = month >= currentMonthIST();
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(month, -1))}
        className="tap-target grid place-items-center rounded-xl border border-line bg-surface text-ink hover:bg-elevated"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <h2 aria-live="polite" className="text-base font-semibold text-ink">
        {formatMonth(month)}
      </h2>
      <button
        type="button"
        aria-label="Next month"
        disabled={isCurrent}
        onClick={() => onChange(shiftMonth(month, 1))}
        className="tap-target grid place-items-center rounded-xl border border-line bg-surface text-ink hover:bg-elevated disabled:opacity-40"
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
