import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStatus, deleteStatus, listAllStatuses, updateStatus } from '../src/api/statuses';
import Statuses from '../src/pages/Statuses';
import { admin, apiError, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/statuses');

const statuses = [
  { id: 1, name: 'New', sort_order: 1, is_active: true },
  { id: 2, name: 'Archived', sort_order: 9, is_active: false },
];

describe('Statuses page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listAllStatuses.mockResolvedValue({ data: statuses });
  });

  it('lists every status with its active state', async () => {
    renderWithProviders(<Statuses />, { user: admin });
    expect(await screen.findByText('Archived')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'New is active' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Archived is active' })).not.toBeChecked();
  });

  it('shows an empty state when there are no statuses', async () => {
    listAllStatuses.mockResolvedValue({ data: [] });
    renderWithProviders(<Statuses />, { user: admin });
    expect(await screen.findByText('No statuses yet')).toBeInTheDocument();
  });

  it('shows an error with retry when loading fails', async () => {
    listAllStatuses.mockRejectedValueOnce(apiError(500, { message: 'Server exploded' }));
    renderWithProviders(<Statuses />, { user: admin });
    expect(await screen.findByText('Server exploded')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Archived')).toBeInTheDocument();
  });

  it('requires a name before creating a status', async () => {
    renderWithProviders(<Statuses />, { user: admin });
    await userEvent.click(await screen.findByRole('button', { name: 'Add status' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create status' }));
    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(createStatus).not.toHaveBeenCalled();
  });

  it('creates a status and reloads the list', async () => {
    createStatus.mockResolvedValue({ data: { id: 3 } });
    renderWithProviders(<Statuses />, { user: admin });
    await userEvent.click(await screen.findByRole('button', { name: 'Add status' }));
    await userEvent.type(screen.getByLabelText(/^name/i), '  Site visit ');
    await userEvent.type(screen.getByLabelText(/display order/i), '4');
    await userEvent.click(screen.getByRole('button', { name: 'Create status' }));

    await waitFor(() => expect(createStatus).toHaveBeenCalledWith({ name: 'Site visit', is_active: true, sort_order: 4 }));
    await waitFor(() => expect(listAllStatuses).toHaveBeenCalledTimes(2));
  });

  it('maps a backend duplicate-name error onto the field', async () => {
    createStatus.mockRejectedValue(apiError(422, { message: 'Validation failed', errors: { name: 'Name already exists' } }));
    renderWithProviders(<Statuses />, { user: admin });
    await userEvent.click(await screen.findByRole('button', { name: 'Add status' }));
    await userEvent.type(screen.getByLabelText(/^name/i), 'New');
    await userEvent.click(screen.getByRole('button', { name: 'Create status' }));
    expect(await screen.findByText('Name already exists')).toBeInTheDocument();
  });

  it('asks for confirmation before deactivating', async () => {
    updateStatus.mockResolvedValue({ data: {} });
    renderWithProviders(<Statuses />, { user: admin });
    await userEvent.click(await screen.findByRole('switch', { name: 'New is active' }));
    expect(updateStatus).not.toHaveBeenCalled();

    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Deactivate' }));
    await waitFor(() => expect(updateStatus).toHaveBeenCalledWith(1, { name: 'New', sort_order: 1, is_active: false }));
  });

  it('confirms before deleting and surfaces the in-use conflict', async () => {
    deleteStatus.mockRejectedValue(apiError(409, { message: 'Status is in use; deactivate it instead' }));
    renderWithProviders(<Statuses />, { user: admin });
    await userEvent.click(await screen.findByRole('button', { name: 'Delete New' }));
    expect(deleteStatus).not.toHaveBeenCalled();

    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(deleteStatus).toHaveBeenCalledWith(1));
    expect(await screen.findByRole('alert')).toHaveTextContent('Status is in use; deactivate it instead');
  });
});
