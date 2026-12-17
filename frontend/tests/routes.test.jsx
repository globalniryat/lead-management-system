import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import App from '../src/App';
import { getDashboard } from '../src/api/dashboard';
import { listAllStatuses, listStatuses } from '../src/api/statuses';
import { listUsers } from '../src/api/users';
import { admin, regularUser, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/dashboard');
vi.mock('../src/api/users');
vi.mock('../src/api/statuses');

const DASHBOARD_TITLE = /^Good (morning|afternoon|evening), (Uma|Ada)$/;

const dashboard = {
  total_leads: 3,
  status_counts: [
    { status_id: 1, status_name: 'New', count: 2 },
    { status_id: 2, status_name: 'Converted', count: 1 },
  ],
  upcoming_followups: [{ lead_id: 1, lead_name: 'Jane Doe', next_interaction_date: '2030-03-01', status_name: 'New' }],
  recent_leads: [],
};

describe('role-based routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDashboard.mockResolvedValue({ data: dashboard });
    listUsers.mockResolvedValue({ data: [], meta: { current_page: 1, per_page: 10, total: 0, total_pages: 0 } });
    listAllStatuses.mockResolvedValue({ data: [] });
    listStatuses.mockResolvedValue({ data: [] });
  });

  it.each(['/users', '/statuses', '/import'])('redirects a regular user from %s to the dashboard', async (route) => {
    renderWithProviders(<App />, { user: regularUser, route });
    expect(await screen.findByRole('heading', { name: DASHBOARD_TITLE })).toBeInTheDocument();
    expect(listUsers).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
  });

  it('shows admin navigation and the users page to admins', async () => {
    renderWithProviders(<App />, { user: admin, route: '/users' });
    expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add user' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Statuses' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Import' })).toBeInTheDocument();
  });

  it('sends anonymous visitors to the login page', async () => {
    renderWithProviders(<App />, { route: '/leads' });
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it.each([
    ['/users', 'Users'],
    ['/leads/new', 'New lead'],
    ['/dashboard', DASHBOARD_TITLE],
  ])('shows the page title once, not repeated in the top bar, for %s', async (route, title) => {
    renderWithProviders(<App />, { user: admin, route });
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    const banner = within(screen.getByRole('banner'));
    expect(banner.queryByText(title)).not.toBeInTheDocument();
    expect(banner.queryByRole('heading')).not.toBeInTheDocument();
    expect(banner.getByRole('button', { name: 'Account menu' })).toBeInTheDocument();
  });

  it('shows the phone of recent leads on its own line with a relative time beside it', async () => {
    getDashboard.mockResolvedValue({
      data: {
        ...dashboard,
        recent_leads: [{ id: 5, name: 'Raj Rao', country_code: '+91', phone: '9000000005', status_name: 'New', updated_at: '2030-03-01 10:00:00' }],
      },
    });
    renderWithProviders(<App />, { user: regularUser, route: '/dashboard' });
    const phone = await screen.findByText('+91 9000000005');
    expect(phone.textContent).toBe('+91 9000000005');
    expect(phone.previousElementSibling).toHaveTextContent('Raj Rao');
    expect(phone.parentElement.parentElement).toHaveTextContent('Just now');
  });

  it('renders a friendly page for unknown routes', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/nope' });
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });

  it('renders dashboard totals, status counts and follow-ups', async () => {
    renderWithProviders(<App />, { user: regularUser, route: '/dashboard' });
    expect(await screen.findByRole('heading', { name: 'Leads by status' })).toBeInTheDocument();
    expect(screen.queryByText('Total leads')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Leads by status: New 2, Converted 1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Jane Doe/ })).toBeInTheDocument();
    expect(screen.getByText('No leads yet')).toBeInTheDocument();
  });
});

describe('public home page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDashboard.mockResolvedValue({ data: dashboard });
  });

  it('is public and does not redirect anonymous visitors to the login page', async () => {
    renderWithProviders(<App />, { route: '/' });
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('keeps the dashboard private', async () => {
    renderWithProviders(<App />, { route: '/dashboard' });
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('shows the dashboard at /dashboard for a signed-in user', async () => {
    renderWithProviders(<App />, { user: admin, route: '/dashboard' });
    expect(await screen.findByRole('heading', { level: 1, name: DASHBOARD_TITLE })).toBeInTheDocument();
  });
});

describe('post-login redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDashboard.mockResolvedValue({ data: dashboard });
    listUsers.mockResolvedValue({ data: [], meta: { current_page: 1, per_page: 10, total: 0, total_pages: 0 } });
  });

  it('lands on the dashboard by default after signing in', async () => {
    renderWithProviders(<App />, { user: admin, route: '/login' });
    expect(await screen.findByRole('heading', { level: 1, name: DASHBOARD_TITLE })).toBeInTheDocument();
  });

  it('returns to the originally requested page after signing in', async () => {
    renderWithProviders(<App />, { user: admin, route: { pathname: '/login', state: { from: { pathname: '/users', search: '' } } } });
    expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument();
  });
});
