import { screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TransactionsScreen } from '@/screens/TransactionsScreen';
import { API, resetState } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderWithProviders } from '@/test/render';

beforeEach(() => resetState());

describe('TransactionsScreen', () => {
  it('renders the session list and groups it by IST date', async () => {
    renderWithProviders(<TransactionsScreen />, { route: '/transactions?month=2026-11' });

    expect(await screen.findByText('Tea stall')).toBeInTheDocument();
    expect(screen.getByText('Unknown merchant')).toBeInTheDocument();
    expect(screen.getByText(/3 loaded transactions/)).toBeInTheDocument();
    expect(screen.getByText('23 Nov 2026')).toBeInTheDocument();
  });

  it('sets a category through PATCH and shows it optimistically', async () => {
    const user = userEvent.setup();
    const patchBody = vi.fn();
    server.use(
      http.patch(`${API}/api/transactions/:id`, async ({ request, params }) => {
        const body = await request.json();
        patchBody({ id: String(params.id), ...(body as object) });
        return HttpResponse.json({
          _id: String(params.id),
          accountId: null,
          amountRupees: 100,
          direction: 'DEBIT',
          counterparty: 'Tea stall',
          counterpartyVpa: null,
          ts: '2026-11-23T10:15:00.000Z',
          tsPrecision: 'EXACT',
          dateIST: '2026-11-23',
          utr: null,
          balanceAfterRupees: null,
          channel: 'UPI',
          status: 'CONFIRMED',
          category: 'Food & Dining',
          note: null,
          sources: [{ type: 'SMS', at: '2026-11-23T10:15:00.000Z' }],
        });
      }),
    );
    renderWithProviders(<TransactionsScreen />, { route: '/transactions?month=2026-11' });

    await user.click(await screen.findByRole('button', { name: /Tea stall/ }));
    expect(screen.getByRole('dialog', { name: /Transaction details/i })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'Food & Dining');
    await user.click(screen.getByRole('button', { name: /Save changes/i }));

    expect(await screen.findByText(/Transaction updated/)).toBeInTheDocument();
    expect(patchBody).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'Food & Dining' }),
    );
  });

  it('shows an empty state when the filters match nothing', async () => {
    renderWithProviders(<TransactionsScreen />, {
      route: '/transactions?month=2026-11&direction=CREDIT&status=PENDING',
    });

    expect(await screen.findByText('No transactions found')).toBeInTheDocument();
  });
});
