import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { importLeads } from '../src/api/leads';
import Import from '../src/pages/Import';
import { admin, apiError, renderWithProviders } from './renderWithProviders';

vi.mock('../src/api/leads');

const csv = (name = 'leads.csv') => new File(['name,country_code,phone,status\n'], name, { type: 'text/csv' });
const xlsx = (name = 'leads.xlsx') =>
  new File(['PK'], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

// Drag and drop bypasses the picker's accept filter, so the page must validate the file itself.
const chooseFile = async (file) => userEvent.setup({ applyAccept: false }).upload(await screen.findByLabelText('Leads file'), file);
const upload = () => userEvent.click(screen.getByRole('button', { name: /upload and import/i }));

describe('Import page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('accepts .csv and .xlsx in the file picker', async () => {
    renderWithProviders(<Import />, { user: admin });
    expect(await screen.findByLabelText('Leads file')).toHaveAttribute('accept', '.csv,.xlsx');
    expect(screen.getByText('Drop a CSV or Excel file here')).toBeInTheDocument();
  });

  it('rejects other file types and keeps upload disabled', async () => {
    renderWithProviders(<Import />, { user: admin });
    await chooseFile(new File(['x'], 'leads.txt', { type: 'text/plain' }));
    expect(await screen.findByText('Choose a .csv or .xlsx file.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload and import/i })).toBeDisabled();
  });

  it('rejects files over 2 MB', async () => {
    renderWithProviders(<Import />, { user: admin });
    const big = csv('big.csv');
    Object.defineProperty(big, 'size', { value: 2 * 1024 * 1024 + 1 });
    await chooseFile(big);
    expect(await screen.findByText('The file is larger than 2 MB.')).toBeInTheDocument();
  });

  it.each([
    ['CSV', csv],
    ['Excel', xlsx],
  ])('uploads a %s file and shows the summary with row-level errors', async (_label, makeFile) => {
    importLeads.mockResolvedValue({
      data: { total: 3, success: 2, failed: 1, errors: [{ row: 3, field: 'phone', message: 'Duplicate phone number' }], errors_truncated: false },
    });
    renderWithProviders(<Import />, { user: admin });
    const file = makeFile();
    await chooseFile(file);
    await upload();

    await waitFor(() => expect(importLeads).toHaveBeenCalledWith(file));
    expect(await screen.findByText('Total')).toBeInTheDocument();
    expect(screen.getByText('Duplicate phone number')).toBeInTheDocument();
    expect(screen.getByText('Row 3')).toBeInTheDocument();
    expect(screen.queryByText(/Showing the first/)).not.toBeInTheDocument();
  });

  it('says so when the error list was cut off by the server', async () => {
    const errors = Array.from({ length: 200 }, (_, index) => ({ row: index + 2, field: 'phone', message: 'Invalid phone' }));
    importLeads.mockResolvedValue({ data: { total: 500, success: 0, failed: 500, errors, errors_truncated: true } });
    renderWithProviders(<Import />, { user: admin });
    await chooseFile(csv());
    await upload();

    expect(await screen.findByText(/Showing the first 200 errors\. 500 rows failed in total/)).toBeInTheDocument();
  });

  it('shows the backend message when the upload is rejected', async () => {
    importLeads.mockRejectedValue(apiError(422, { message: 'Missing required column: status' }));
    renderWithProviders(<Import />, { user: admin });
    await chooseFile(csv());
    await upload();

    expect(await screen.findByText('Missing required column: status')).toBeInTheDocument();
  });
});
