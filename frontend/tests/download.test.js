import { describe, expect, it } from 'vitest';
import { filenameFromDisposition } from '../src/utils/download';

describe('filenameFromDisposition', () => {
  it('reads a quoted filename', () => {
    expect(filenameFromDisposition('attachment; filename="leads-2030-01-01.xlsx"', 'fallback.xlsx')).toBe('leads-2030-01-01.xlsx');
  });

  it('reads an unquoted filename', () => {
    expect(filenameFromDisposition('attachment; filename=leads.csv', 'fallback.csv')).toBe('leads.csv');
  });

  it('prefers the encoded filename', () => {
    expect(filenameFromDisposition("attachment; filename=\"leads.csv\"; filename*=UTF-8''leads%20today.csv", 'x.csv')).toBe('leads today.csv');
  });

  it('falls back when the header is missing or has no filename', () => {
    expect(filenameFromDisposition(undefined, 'leads-export.csv')).toBe('leads-export.csv');
    expect(filenameFromDisposition('attachment', 'leads-export.xlsx')).toBe('leads-export.xlsx');
  });
});
