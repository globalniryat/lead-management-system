import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import { AuthContext } from '../src/auth/AuthContext';
import { NotifyProvider } from '../src/components/NotifyProvider';
import theme from '../src/theme';

export const admin = { id: 1, name: 'Ada Admin', email: 'admin@example.com', role: 'admin', is_active: true };
export const regularUser = { id: 2, name: 'Uma User', email: 'user@example.com', role: 'user', is_active: true };

export function renderWithProviders(ui, { user = null, loading = false, route = '/' } = {}) {
  const auth = { user, loading, login: vi.fn(), logout: vi.fn() };
  return {
    auth,
    ...render(
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[route]}>
          <NotifyProvider>
            <AuthContext.Provider value={auth}>{ui}</AuthContext.Provider>
          </NotifyProvider>
        </MemoryRouter>
      </ThemeProvider>,
    ),
  };
}

export const apiError = (status, data) => ({ response: { status, data } });
