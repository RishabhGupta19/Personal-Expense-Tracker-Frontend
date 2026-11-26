import { userEvent } from '@testing-library/user-event';
import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { ConnectScreen } from '@/screens/ConnectScreen';
import { API } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderWithProviders } from '@/test/render';

function renderConnect() {
  return renderWithProviders(
    <Routes>
      <Route path="/connect" element={<ConnectScreen />} />
      <Route path="/" element={<h1>Dashboard reached</h1>} />
    </Routes>,
    { route: '/connect', token: '' },
  );
}

describe('ConnectScreen', () => {
  it('validates the token before storing it and then navigates home', async () => {
    const user = userEvent.setup();
    renderConnect();

    await user.type(screen.getByLabelText(/API token/i), 'a'.repeat(40));
    await user.click(screen.getByRole('button', { name: /connect/i }));

    expect(await screen.findByText('Dashboard reached')).toBeInTheDocument();
    expect(localStorage.getItem('paisa.api.token')).toBe('a'.repeat(40));
  });

  it('shows a safe error for a rejected token without echoing it', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${API}/api/accounts`, () =>
        HttpResponse.json(
          { error: { code: 'UNAUTHORIZED', message: 'Missing or invalid bearer token' } },
          { status: 401 },
        ),
      ),
    );
    renderConnect();

    await user.type(screen.getByLabelText(/API token/i), 'secret-token-value');
    await user.click(screen.getByRole('button', { name: /connect/i }));

    expect(await screen.findByText('Missing or invalid bearer token')).toBeInTheDocument();
    expect(localStorage.getItem('paisa.api.token')).toBeFalsy();
    expect(document.body).not.toHaveTextContent('secret-token-value', { normalizeWhitespace: true });
  });
});
