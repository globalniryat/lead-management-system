import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { exportLeads } from '../src/api/leads';
import ExportMenu from '../src/components/leads/ExportMenu';
import { downloadBlob } from '../src/utils/download';
import { apiError, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');
vi.mock('../src/utils/download');

describe('ExportMenu', () => {
  beforeEach(() => vi.clearAllMocks());

  it('offers CSV and Excel from one accessible menu button', async () => {
    renderWithProviders(<ExportMenu filters={{}} />);
    const button = screen.getByRole('button', { name: 'Export' });
    expect(button).toHaveAttribute('aria-haspopup', 'menu');
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['CSV (.csv)', 'Excel (.xlsx)']);
  });

  it('exports in the chosen format with the filters and saves under the server filename', async () => {
    const blob = new Blob(['id']);
    exportLeads.mockResolvedValue({ blob, filename: 'leads-2030-01-01.xlsx' });
    renderWithProviders(<ExportMenu filters={{ search: 'jane' }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Excel (.xlsx)' }));

    await waitFor(() => expect(downloadBlob).toHaveBeenCalledWith(blob, 'leads-2030-01-01.xlsx'));
    expect(exportLeads).toHaveBeenCalledWith({ search: 'jane' }, 'xlsx');
  });

  it('defaults to nothing until a format is picked', async () => {
    renderWithProviders(<ExportMenu filters={{}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    expect(exportLeads).not.toHaveBeenCalled();
  });

  it('shows the server message when the export fails', async () => {
    exportLeads.mockRejectedValue(apiError(403, { message: 'Only admins can export leads' }));
    renderWithProviders(<ExportMenu filters={{}} />);

    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'CSV (.csv)' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only admins can export leads');
    expect(downloadBlob).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Export' })).toBeEnabled();
  });
});
