import { screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { AddScreen } from '@/screens/AddScreen';
import { API } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderWithProviders } from '@/test/render';

describe('AddScreen', () => {
  it('sends rupees to the API and converts the IST wall time to an instant', async () => {
    const user = userEvent.setup();
    const posted = vi.fn();
    server.use(
      http.post(`${API}/api/transactions`, async ({ request }) => {
        const body = await request.json();
        posted(body);
        return HttpResponse.json(
          {
            _id: '65f0000000000000000000ff',
            ...(body as object),
            counterpartyVpa: null,
            utr: null,
            balanceAfterRupees: null,
            channel: 'OTHER',
            status: 'CONFIRMED',
            tsPrecision: 'EXACT',
            dateIST: '2026-11-24',
            category: null,
            note: null,
            sources: [{ type: 'MANUAL', at: '2026-11-24T00:00:00.000Z' }],
          },
          { status: 201 },
        );
      }),
    );
    renderWithProviders(<AddScreen />, { route: '/add' });

    await user.type(screen.getByLabelText('Amount'), '19.99');
    await user.type(screen.getByLabelText(/Paid to/i), 'Tea stall');
    await user.clear(screen.getByLabelText(/Date & time/i));
    await user.type(screen.getByLabelText(/Date & time/i), '2026-11-24T00:15');
    await user.click(screen.getByRole('button', { name: /Add transaction/i }));

    expect(await screen.findByText('Transaction added')).toBeInTheDocument();
    expect(posted).toHaveBeenCalledWith(
      expect.objectContaining({
        amountRupees: 19.99,
        direction: 'DEBIT',
        accountId: null,
        ts: '2026-11-23T18:45:00.000Z',
      }),
    );
  });
});
