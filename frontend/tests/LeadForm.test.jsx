import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createLead, getLead, updateLead } from '../src/api/leads';
import { listStatuses } from '../src/api/statuses';
import LeadForm from '../src/pages/LeadForm';
import { apiError, regularUser, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');
vi.mock('../src/api/statuses');

const statuses = [
  { id: 1, name: 'New' },
  { id: 2, name: 'Contacted' },
];

const renderForm = (route = '/leads/new') =>
  renderWithProviders(
    <Routes>
      <Route path="/leads/new" element={<LeadForm />} />
      <Route path="/leads/:id/edit" element={<LeadForm />} />
      <Route path="/leads/:id" element={<div>Detail page</div>} />
    </Routes>,
    { user: regularUser, route },
  );

async function chooseStatus(name) {
  await userEvent.click(screen.getByRole('combobox', { name: /status/i }));
  await userEvent.click(await screen.findByRole('option', { name }));
}

describe('LeadForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listStatuses.mockResolvedValue({ data: statuses });
  });

  it('shows required-field errors without calling the API', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));

    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Phone is required')).toBeInTheDocument();
    expect(screen.getByText('Select a status')).toBeInTheDocument();
    expect(createLead).not.toHaveBeenCalled();
  });

  it('moves focus to the first invalid field', async () => {
    renderForm();
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));
    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/^name/i)).toHaveFocus();
  });

  it('accepts a phone typed with brackets and dashes and saves digits only', async () => {
    createLead.mockResolvedValue({ data: { id: 5 } });
    renderForm();
    await userEvent.type(screen.getByLabelText(/^name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/phone number/i), '(982) 001-1001');
    await chooseStatus('New');
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));

    await waitFor(() => expect(createLead).toHaveBeenCalledWith({ name: 'Jane', country_code: '+91', phone: '9820011001', status_id: 1 }));
  });

  it('cancels to the lead list for a new lead and to the lead for an edit', async () => {
    const { unmount } = renderForm();
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/leads');
    unmount();

    getLead.mockResolvedValue({
      data: { id: 9, name: 'Raj', country_code: '+91', phone: '9000000001', status_id: 1, status_name: 'New', created_by: 2 },
    });
    renderForm('/leads/9/edit');
    expect(await screen.findByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/leads/9');
  });

  it('rejects a phone number that is too short', async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/^name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/phone number/i), '123');
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));

    expect(await screen.findByText('Phone must be 6-15 digits')).toBeInTheDocument();
  });

  it('normalises the country code and phone before saving, then opens the lead', async () => {
    createLead.mockResolvedValue({ data: { id: 5 } });
    renderForm();
    await userEvent.type(screen.getByLabelText(/^name/i), '  Jane Doe ');
    const code = screen.getByLabelText(/code/i);
    await userEvent.clear(code);
    await userEvent.type(code, '44');
    await userEvent.type(screen.getByLabelText(/phone number/i), '98765 43210');
    await chooseStatus('Contacted');
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));

    await waitFor(() =>
      expect(createLead).toHaveBeenCalledWith({ name: 'Jane Doe', country_code: '+44', phone: '9876543210', status_id: 2 }),
    );
    expect(await screen.findByText('Detail page')).toBeInTheDocument();
  });

  it('maps backend 422 errors onto the matching fields', async () => {
    createLead.mockRejectedValue(
      apiError(422, { message: 'Validation failed', errors: { phone: 'This phone number already exists' } }),
    );
    renderForm();
    await userEvent.type(screen.getByLabelText(/^name/i), 'Jane');
    await userEvent.type(screen.getByLabelText(/phone number/i), '9876543210');
    await chooseStatus('New');
    await userEvent.click(screen.getByRole('button', { name: 'Create lead' }));

    expect(await screen.findByText('This phone number already exists')).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('loads an existing lead for editing and saves changes', async () => {
    getLead.mockResolvedValue({
      data: { id: 9, name: 'Raj', country_code: '+91', phone: '9000000001', status_id: 1, status_name: 'New', created_by: 2 },
    });
    updateLead.mockResolvedValue({ data: { id: 9 } });
    renderForm('/leads/9/edit');

    const name = await screen.findByDisplayValue('Raj');
    await userEvent.clear(name);
    await userEvent.type(name, 'Raj Kumar');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() =>
      expect(updateLead).toHaveBeenCalledWith(9, { name: 'Raj Kumar', country_code: '+91', phone: '9000000001', status_id: 1 }),
    );
    expect(within(document.body).getByText('Lead updated')).toBeInTheDocument();
  });

  it('shows an error state when the lead cannot be loaded', async () => {
    getLead.mockRejectedValue(apiError(404, { message: 'Lead not found' }));
    renderForm('/leads/9/edit');
    expect(await screen.findByText('Lead not found')).toBeInTheDocument();
  });
});
