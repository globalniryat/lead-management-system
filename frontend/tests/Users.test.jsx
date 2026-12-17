import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createUser, listUsers, setUserActive } from '../src/api/users';
import Users from '../src/pages/Users';
import { admin, apiError, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/users');

const users = [
  { id: 1, name: 'Ada Admin', email: 'admin@example.com', role: 'admin', is_active: true, lead_count: 4 },
  { id: 2, name: 'Uma User', email: 'user@example.com', role: 'user', is_active: true, lead_count: 2 },
];
const meta = { current_page: 1, per_page: 10, total: 2, total_pages: 1 };

describe('Users page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listUsers.mockResolvedValue({ data: users, meta });
  });

  it('lists users and prevents deactivating yourself', async () => {
    renderWithProviders(<Users />, { user: admin });
    expect(await screen.findByText('Uma User')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Ada Admin is active' })).toBeDisabled();
    expect(screen.getByRole('switch', { name: 'Uma User is active' })).toBeEnabled();
    expect(screen.getByRole('switch', { name: 'Uma User is active' })).toBeChecked();
  });

  it('reads the page and page size from the URL and writes changes back to it', async () => {
    listUsers.mockResolvedValue({ data: users, meta: { current_page: 2, per_page: 25, total: 60, total_pages: 3 } });
    renderWithProviders(<Users />, { user: admin, route: '/users?page=2&per_page=25' });
    await screen.findByText('Uma User');
    expect(listUsers).toHaveBeenCalledWith({ page: 2, per_page: 25 });

    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    await waitFor(() => expect(listUsers).toHaveBeenLastCalledWith({ page: 3, per_page: 25 }));
  });

  it('asks for confirmation before deactivating another user', async () => {
    setUserActive.mockResolvedValue({ data: {} });
    renderWithProviders(<Users />, { user: admin });
    await userEvent.click(await screen.findByRole('switch', { name: 'Uma User is active' }));
    expect(setUserActive).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Deactivate' }));
    await waitFor(() => expect(setUserActive).toHaveBeenCalledWith(2, false));
  });

  it('validates the add-user form and shows backend field errors', async () => {
    createUser.mockRejectedValue(apiError(422, { message: 'Validation failed', errors: { email: 'Email already in use' } }));
    renderWithProviders(<Users />, { user: admin });
    await userEvent.click(await screen.findByRole('button', { name: 'Add user' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create user' }));
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText(/^name/i), 'New Person');
    await userEvent.type(screen.getByLabelText(/^email/i), 'taken@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'Passw0rd!');
    await userEvent.click(screen.getByRole('button', { name: 'Create user' }));

    expect(await screen.findByText('Email already in use')).toBeInTheDocument();
  });
});
