/** The 14 categories offered in the UI. `null` means Uncategorized. */
export const CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Shopping',
  'Bills & Utilities',
  'Rent',
  'Health',
  'Entertainment',
  'Education',
  'Travel',
  'Personal Care',
  'Gifts & Donations',
  'Investments',
  'Other',
] as const;

export const UNCATEGORIZED = 'Uncategorized';

export function isCategory(value: string | null): value is (typeof CATEGORIES)[number] {
  return value !== null && (CATEGORIES as readonly string[]).includes(value);
}
