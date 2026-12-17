import { beforeEach, describe, expect, it, vi } from 'vitest';
import client from '../src/api/axiosClient';
import { getErrorInfo } from '../src/api/errors';
import { exportLeads } from '../src/api/leads';

vi.mock('../src/api/axiosClient', () => ({ default: { get: vi.fn() }, unwrap: (request) => request.then((response) => response.data) }));

describe('exportLeads', () => {
  beforeEach(() => vi.clearAllMocks());

  it('requests the chosen format with the filters and returns the server filename', async () => {
    const blob = new Blob(['id']);
    client.get.mockResolvedValue({ data: blob, headers: { 'content-disposition': 'attachment; filename="leads-2030.xlsx"' } });

    const result = await exportLeads({ search: 'jane' }, 'xlsx');

    expect(client.get).toHaveBeenCalledWith('/leads/export', { params: { search: 'jane', format: 'xlsx' }, responseType: 'blob' });
    expect(result).toEqual({ blob, filename: 'leads-2030.xlsx' });
  });

  it('falls back to a default filename for the format', async () => {
    client.get.mockResolvedValue({ data: new Blob(['id']), headers: {} });
    expect((await exportLeads({}, 'csv')).filename).toBe('leads-export.csv');
  });

  it('exposes the JSON error message hidden inside a blob response', async () => {
    const body = new Blob([JSON.stringify({ message: 'Export is not available' })], { type: 'application/json' });
    client.get.mockRejectedValue({ response: { status: 403, data: body } });

    const error = await exportLeads({}, 'csv').catch((caught) => caught);

    expect(getErrorInfo(error).message).toBe('Export is not available');
  });

  it('keeps a generic message when the blob is not JSON', async () => {
    client.get.mockRejectedValue({ response: { status: 500, data: new Blob(['<html>']) } });
    const error = await exportLeads({}, 'csv').catch((caught) => caught);
    expect(getErrorInfo(error).message).toMatch(/went wrong/);
  });
});
