import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { addLeadUpdate, getLead, listLeadUpdates } from '../src/api/leads';
import { listStatuses } from '../src/api/statuses';
import LeadDetail from '../src/pages/LeadDetail';
import { admin, apiError, regularUser, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');
vi.mock('../src/api/statuses');

const lead = {
  id: 7,
  name: 'Jane Doe',
  country_code: '+91',
  phone: '9876543210',
  status_id: 1,
  status_name: 'New',
  created_by: 2,
  created_by_name: 'Uma User',
  created_at: '2030-01-01 10:00:00',
  updated_at: '2030-01-02 10:00:00',
};

const updates = [
  { id: 2, lead_id: 7, status_id: 2, status_name: 'Contacted', message: 'Second call went well', next_interaction_date: '2030-02-01', created_by_name: 'Uma User', created_at: '2030-01-02 10:00:00' },
  { id: 1, lead_id: 7, status_id: 1, status_name: 'New', message: 'First contact', next_interaction_date: null, created_by_name: 'Uma User', created_at: '2030-01-01 11:00:00' },
];

const renderDetail = (user) =>
  renderWithProviders(
    <Routes>
      <Route path="/leads/:id" element={<LeadDetail />} />
      <Route path="/leads" element={<div>Leads list</div>} />
    </Routes>,
    { user, route: '/leads/7' },
  );

describe('LeadDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getLead.mockResolvedValue({ data: lead });
    listLeadUpdates.mockResolvedValue({ data: updates });
    listStatuses.mockResolvedValue({ data: [{ id: 1, name: 'New' }, { id: 2, name: 'Contacted' }] });
  });

  it('shows lead information including creator', async () => {
    renderDetail(regularUser);
    expect(await screen.findByRole('heading', { name: 'Jane Doe' })).toBeInTheDocument();
    expect(screen.getAllByText('+91 9876543210').length).toBeGreaterThan(0);
    expect(screen.getByText('Created by')).toBeInTheDocument();
    expect(screen.getAllByText('Uma User').length).toBeGreaterThan(0);
  });

  it('shows edit, delete and the update form to the owner', async () => {
    renderDetail(regularUser);
    expect(await screen.findByRole('link', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add update' })).toBeInTheDocument();
  });

  it('shows the same actions to an admin who is not the owner', async () => {
    renderDetail(admin);
    expect(await screen.findByRole('link', { name: 'Edit' })).toBeInTheDocument();
  });

  it('hides edit, delete and the update form from a non-owner', async () => {
    renderDetail({ ...regularUser, id: 3 });
    await screen.findByRole('heading', { name: 'Jane Doe' });
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add update' })).not.toBeInTheDocument();
  });

  it('lists history in the order given with no edit or delete controls', async () => {
    renderDetail(regularUser);
    const history = await screen.findByRole('list', { name: 'Update history' });
    const items = within(history).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Second call went well');
    expect(items[1]).toHaveTextContent('First contact');
    expect(within(history).queryByRole('button')).not.toBeInTheDocument();
    expect(within(history).queryByRole('link')).not.toBeInTheDocument();
  });

  it('places the history before the update form in reading order', async () => {
    renderDetail(regularUser);
    const history = await screen.findByRole('heading', { name: 'History' });
    const form = screen.getByRole('heading', { name: 'Add update' });
    expect(history.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('requires a message before saving an update', async () => {
    renderDetail(regularUser);
    await userEvent.click(await screen.findByRole('button', { name: 'Add update' }));
    expect(await screen.findByText('Message is required')).toBeInTheDocument();
    expect(addLeadUpdate).not.toHaveBeenCalled();
  });

  it('saves an update and refreshes the history', async () => {
    addLeadUpdate.mockResolvedValue({ data: { id: 3 } });
    renderDetail(regularUser);
    await userEvent.type(await screen.findByLabelText(/^message/i), '  Sent brochure ');
    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));

    await waitFor(() => expect(addLeadUpdate).toHaveBeenCalledWith(7, { status_id: 1, message: 'Sent brochure' }));
    await waitFor(() => expect(listLeadUpdates).toHaveBeenCalledTimes(2));
  });

  it('shows backend validation errors on the update form', async () => {
    addLeadUpdate.mockRejectedValue(apiError(422, { message: 'Validation failed', errors: { next_interaction_date: 'Date cannot be in the past' } }));
    renderDetail(regularUser);
    await userEvent.type(await screen.findByLabelText(/^message/i), 'Called');
    await userEvent.click(screen.getByRole('button', { name: 'Add update' }));

    expect(await screen.findByText('Date cannot be in the past')).toBeInTheDocument();
  });

  it('shows an error state with a way back when the lead is missing', async () => {
    getLead.mockRejectedValue(apiError(404, { message: 'Lead not found' }));
    renderDetail(regularUser);
    expect(await screen.findByText('Lead not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to leads' })).toBeInTheDocument();
  });
});
