import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { addLeadUpdate } from '../src/api/leads';
import UpdateForm from '../src/components/leads/UpdateForm';
import { toISODate } from '../src/utils/format';
import { apiError, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');

const lead = { id: 7, status_id: 1, status_name: 'New' };
const statuses = [
  { id: 1, name: 'New' },
  { id: 2, name: 'Contacted' },
];

const setup = (props = {}) => {
  const onSaved = vi.fn();
  renderWithProviders(<UpdateForm lead={lead} statuses={statuses} onSaved={onSaved} {...props} />);
  return { onSaved };
};

describe('UpdateForm', () => {
  beforeEach(() => vi.clearAllMocks());

  it('starts on the lead status and asks for a message', async () => {
    setup();
    expect(screen.getByRole('combobox', { name: /status/i })).toHaveTextContent('New');

    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));
    expect(await screen.findByText('Message is required')).toBeInTheDocument();
    expect(addLeadUpdate).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/^message/i)).toHaveFocus();
  });

  it('does not allow a past follow-up date', async () => {
    setup();
    await userEvent.type(screen.getByLabelText(/^message/i), 'Called');
    await userEvent.type(screen.getByLabelText(/next interaction date/i), '2000-01-01');
    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));
    expect(await screen.findByText('Date cannot be in the past')).toBeInTheDocument();
    expect(addLeadUpdate).not.toHaveBeenCalled();
  });

  it('sends the trimmed message, new status and optional date, then clears the message', async () => {
    addLeadUpdate.mockResolvedValue({ data: { id: 1 } });
    const { onSaved } = setup();
    const today = toISODate(new Date());

    await userEvent.click(screen.getByRole('combobox', { name: /status/i }));
    await userEvent.click(await screen.findByRole('option', { name: 'Contacted' }));
    await userEvent.type(screen.getByLabelText(/^message/i), '  Sent brochure ');
    await userEvent.type(screen.getByLabelText(/next interaction date/i), today);
    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));

    await waitFor(() => expect(addLeadUpdate).toHaveBeenCalledWith(7, { status_id: 2, message: 'Sent brochure', next_interaction_date: today }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(screen.getByLabelText(/^message/i)).toHaveValue('');
    expect(screen.getByRole('combobox', { name: /status/i })).toHaveTextContent('Contacted');
  });

  it('keeps a deactivated current status selectable', () => {
    setup({ statuses: [{ id: 2, name: 'Contacted' }] });
    expect(screen.getByRole('combobox', { name: /status/i })).toHaveTextContent('New');
  });

  it('shows the backend error and keeps what was typed', async () => {
    addLeadUpdate.mockRejectedValue(apiError(500, { message: 'Could not save' }));
    setup();
    await userEvent.type(screen.getByLabelText(/^message/i), 'Called');
    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save');
    expect(screen.getByLabelText(/^message/i)).toHaveValue('Called');
  });
});
