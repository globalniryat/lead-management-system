import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getDashboard } from '../src/api/dashboard';
import Dashboard from '../src/pages/Dashboard';
import { admin, apiError, regularUser, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/dashboard');

const data = {
  total_leads: 3,
  status_counts: [
    { status_id: 1, status_name: 'New', count: 2 },
    { status_id: 2, status_name: 'Converted', count: 1 },
  ],
  upcoming_followups: [{ lead_id: 1, lead_name: 'Jane Doe', next_interaction_date: '2030-03-01', status_name: 'New' }],
  recent_leads: [{ id: 5, name: 'Raj Rao', country_code: '+91', phone: '9000000005', status_name: 'New', updated_at: '2030-03-01 10:00:00' }],
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDashboard.mockResolvedValue({ data });
  });

  it('shows the total once, in the status chart, with a legend that filters the leads list', async () => {
    renderWithProviders(<Dashboard />, { user: regularUser });
    expect(await screen.findByRole('heading', { name: 'Leads by status' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Leads by status: New 2, Converted 1' })).toBeInTheDocument();
    expect(screen.getAllByText('3')).toHaveLength(1);

    const legend = screen.getByRole('list', { name: 'Leads by status' });
    expect(within(legend).getByRole('link', { name: /Converted/ })).toHaveAttribute('href', '/leads?status_id=2');
    expect(screen.getByRole('link', { name: 'View all leads' })).toHaveAttribute('href', '/leads');
  });

  it('lists upcoming follow-ups and recent leads as links to the lead', async () => {
    renderWithProviders(<Dashboard />, { user: regularUser });
    expect(await screen.findByRole('link', { name: /Jane Doe/ })).toHaveAttribute('href', '/leads/1');
    expect(screen.getByRole('link', { name: /Raj Rao/ })).toHaveAttribute('href', '/leads/5');
  });

  it('shows empty states for follow-ups and recent leads', async () => {
    getDashboard.mockResolvedValue({ data: { ...data, total_leads: 0, upcoming_followups: [], recent_leads: [] } });
    renderWithProviders(<Dashboard />, { user: regularUser });
    expect(await screen.findByText('No upcoming follow-ups')).toBeInTheDocument();
    expect(screen.getByText('No leads yet')).toBeInTheDocument();
  });

  it('describes the scope by role', async () => {
    renderWithProviders(<Dashboard />, { user: admin });
    expect(await screen.findByText('All leads')).toBeInTheDocument();
  });

  it('shows a loading state, then an error with retry', async () => {
    getDashboard.mockRejectedValueOnce(apiError(500, { message: 'Server exploded' }));
    renderWithProviders(<Dashboard />, { user: regularUser });
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(await screen.findByText('Server exploded')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('heading', { name: 'Leads by status' })).toBeInTheDocument();
  });
});
