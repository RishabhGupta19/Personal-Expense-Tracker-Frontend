import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DashboardScreen } from '@/screens/DashboardScreen';
import { renderWithProviders } from '@/test/render';

describe('DashboardScreen', () => {
  it('shows totals and the unresolved-account banner', async () => {
    renderWithProviders(<DashboardScreen />, { route: '/' });

    expect(await screen.findByText('Spent')).toBeInTheDocument();
    expect(screen.getByText(/needs an account/)).toBeInTheDocument();
    expect(screen.getByText('Top categories')).toBeInTheDocument();
  });
});
