import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from '../src/components/ConfirmDialog';
import { renderWithProviders } from './renderWithProviders';

const setup = (props = {}) => {
  const onConfirm = vi.fn().mockResolvedValue();
  const onClose = vi.fn();
  renderWithProviders(
    <ConfirmDialog open title="Delete lead?" message="This cannot be undone." confirmLabel="Delete" onConfirm={onConfirm} onClose={onClose} {...props} />,
  );
  return { onConfirm, onClose };
};

describe('ConfirmDialog', () => {
  it('shows the title and message', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Delete lead?' })).toBeInTheDocument();
    expect(screen.getByText('This cannot be undone.')).toBeInTheDocument();
  });

  it('calls onConfirm when confirmed', async () => {
    const { onConfirm } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it('calls onClose when cancelled', async () => {
    const { onClose, onConfirm } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('renders nothing when closed', () => {
    setup({ open: false });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
