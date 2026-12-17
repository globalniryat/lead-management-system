import { beforeEach, describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../src/pages/Login';
import { apiError, regularUser, renderWithProviders } from './renderWithProviders';

describe('Login page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows client validation errors and does not call the API', async () => {
    const { auth } = renderWithProviders(<Login />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('does not prefill credentials', () => {
    renderWithProviders(<Login />);
    expect(screen.getByLabelText(/email/i)).toHaveValue('');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('');
  });

  it('submits trimmed credentials', async () => {
    const { auth } = renderWithProviders(<Login />);
    auth.login.mockResolvedValue(regularUser);
    await userEvent.type(screen.getByLabelText(/email/i), 'user@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'User@1234');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(auth.login).toHaveBeenCalledWith('user@example.com', 'User@1234'));
  });

  it('shows the backend error message when sign-in fails', async () => {
    const { auth } = renderWithProviders(<Login />);
    auth.login.mockRejectedValue(apiError(401, { message: 'Invalid email or password' }));
    await userEvent.type(screen.getByLabelText(/email/i), 'user@example.com');
    await userEvent.type(screen.getByLabelText(/^password/i), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('links back to the landing page', () => {
    renderWithProviders(<Login />);
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('focuses the first invalid field after a failed submit', async () => {
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByLabelText(/email/i), 'user@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toHaveFocus();
  });

  it('toggles password visibility', async () => {
    renderWithProviders(<Login />);
    const input = screen.getByLabelText(/^password/i);
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
});

