import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { deleteLead, exportLeads, listLeads } from '../src/api/leads';
import { listStatuses } from '../src/api/statuses';
import Leads from '../src/pages/Leads';
import { admin, regularUser, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');
vi.mock('../src/api/statuses');

const base = { country_code: '+91', status_id: 1, status_name: 'New', created_at: '2030-01-01 10:00:00' };
const rows = [
  { ...base, id: 1, name: 'Own Lead', phone: '9000000001', created_by: 2, created_by_name: 'Uma User' },
  { ...base, id: 2, name: 'Other Lead', phone: '9000000002', created_by: 1, created_by_name: 'Ada Admin' },
];
const meta = { current_page: 1, per_page: 10, total: 2, total_pages: 1 };

describe('Leads page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listLeads.mockResolvedValue({ data: rows, meta });
    listStatuses.mockResolvedValue({ data: [{ id: 1, name: 'New' }, { id: 2, name: 'Converted' }] });
  });

  it('shows edit and delete only for leads the user may modify', async () => {
    renderWithProviders(<Leads />, { user: regularUser });
    expect(await screen.findByText('Own Lead')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Edit Own Lead' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete Own Lead' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Other Lead' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Other Lead' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete Other Lead' })).not.toBeInTheDocument();
  });

  it('hides export, import and the creator column from regular users', async () => {
    renderWithProviders(<Leads />, { user: regularUser });
    await screen.findByText('Own Lead');
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Import' })).not.toBeInTheDocument();
    expect(screen.queryByText('Ada Admin')).not.toBeInTheDocument();
  });

  it('shows export, import and creator names to admins, with edit on every row', async () => {
    renderWithProviders(<Leads />, { user: admin });
    await screen.findByText('Own Lead');
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Import' })).toBeInTheDocument();
    expect(screen.getByText('Ada Admin')).toBeInTheDocument();
    expect(screen.getByText('Uma User')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Other Lead' })).toBeInTheDocument();
  });

  it('sends the URL filters to the API and exports with the same filters', async () => {
    exportLeads.mockResolvedValue({ blob: new Blob(['id']), filename: 'leads.xlsx' });
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    listLeads.mockResolvedValue({ data: rows, meta: { ...meta, current_page: 2, total: 12, total_pages: 2 } });
    renderWithProviders(<Leads />, { user: admin, route: '/leads?search=jane&status_id=1&page=2' });

    await screen.findByText('Own Lead');
    expect(listLeads).toHaveBeenCalledWith({ search: 'jane', status_id: '1', page: 2, per_page: 10 });
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Excel (.xlsx)' }));
    await waitFor(() => expect(exportLeads).toHaveBeenCalledWith({ search: 'jane', status_id: '1' }, 'xlsx'));
  });

  it('confirms before deleting and reloads the list', async () => {
    deleteLead.mockResolvedValue({ data: { id: 1 } });
    renderWithProviders(<Leads />, { user: regularUser });
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Own Lead' }));

    expect(deleteLead).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(deleteLead).toHaveBeenCalledWith(1));
    await waitFor(() => expect(listLeads).toHaveBeenCalledTimes(2));
  });

  it('shows an empty state when there are no leads', async () => {
    listLeads.mockResolvedValue({ data: [], meta: { ...meta, total: 0, total_pages: 0 } });
    renderWithProviders(<Leads />, { user: regularUser });
    expect(await screen.findByText('No leads yet')).toBeInTheDocument();
  });

  it('shows an error state with retry when loading fails', async () => {
    listLeads.mockRejectedValueOnce({ response: { status: 500, data: { message: 'Server exploded' } } });
    renderWithProviders(<Leads />, { user: regularUser });
    expect(await screen.findByText('Server exploded')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Own Lead')).toBeInTheDocument();
  });

  it('jumps to the last page when the page number is past the end', async () => {
    const pagedMeta = { current_page: 3, per_page: 10, total: 25, total_pages: 3 };
    listLeads.mockImplementation(({ page }) =>
      Promise.resolve(page > 3 ? { data: [], meta: { ...pagedMeta, current_page: page } } : { data: rows, meta: { ...pagedMeta, current_page: page } }),
    );
    renderWithProviders(<Leads />, { user: regularUser, route: '/leads?page=999' });

    expect(await screen.findByText('Own Lead')).toBeInTheDocument();
    expect(listLeads).toHaveBeenLastCalledWith({ page: 3, per_page: 10 });
    expect(screen.queryByText('No leads yet')).not.toBeInTheDocument();
    expect(screen.getByText('21–25 of 25')).toBeInTheDocument();
  });

  it('shows matching-filter empty state with a single reset action when filters find nothing', async () => {
    listLeads.mockResolvedValue({ data: [], meta: { ...meta, total: 0, total_pages: 0 } });
    renderWithProviders(<Leads />, { user: regularUser, route: '/leads?search=zzz' });

    expect(await screen.findByText('No matching leads')).toBeInTheDocument();
    expect(screen.queryByText('No leads yet')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Clear' })).toHaveLength(1);

    listLeads.mockResolvedValue({ data: rows, meta });
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(await screen.findByText('Own Lead')).toBeInTheDocument();
    expect(listLeads).toHaveBeenLastCalledWith({ page: 1, per_page: 10 });
  });

  it('keeps the status filter in the URL and refetches when a segment is chosen', async () => {
    renderWithProviders(<Leads />, { user: regularUser, route: '/leads?page=2' });
    await screen.findByText('Own Lead');

    await userEvent.click(await screen.findByRole('radio', { name: 'Converted' }));
    await waitFor(() => expect(listLeads).toHaveBeenLastCalledWith({ status_id: '2', page: 1, per_page: 10 }));
    expect(screen.getByRole('radio', { name: 'Converted' })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: 'All' }));
    await waitFor(() => expect(listLeads).toHaveBeenLastCalledWith({ page: 1, per_page: 10 }));
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('selects the segment from the URL and follows keyboard navigation', async () => {
    renderWithProviders(<Leads />, { user: regularUser, route: '/leads?status_id=1' });
    await screen.findByText('Own Lead');
    const selected = await screen.findByRole('radio', { name: 'New' });
    expect(selected).toBeChecked();
    expect(listLeads).toHaveBeenCalledWith({ status_id: '1', page: 1, per_page: 10 });

    selected.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(listLeads).toHaveBeenLastCalledWith({ status_id: '2', page: 1, per_page: 10 }));
    expect(screen.getByRole('radio', { name: 'Converted' })).toBeChecked();
  });

  it('ignores invalid page and page size values', async () => {
    renderWithProviders(<Leads />, { user: regularUser, route: '/leads?page=-4&per_page=7' });
    await screen.findByText('Own Lead');
    expect(listLeads).toHaveBeenCalledWith({ page: 1, per_page: 10 });
  });
});
