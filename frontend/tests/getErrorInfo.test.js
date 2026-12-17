import { describe, expect, it } from 'vitest';
import { getErrorInfo } from '../src/api/errors';

describe('getErrorInfo', () => {
  it('extracts the message and field errors from a 422 response', () => {
    const error = { response: { data: { message: 'Validation failed', errors: { phone: 'Duplicate' } } } };
    expect(getErrorInfo(error)).toEqual({ message: 'Validation failed', errors: { phone: 'Duplicate' } });
  });

  it('falls back to friendly messages', () => {
    expect(getErrorInfo({ response: { data: null } }).message).toMatch(/went wrong/);
    expect(getErrorInfo(new Error('Network Error')).message).toMatch(/Cannot reach the server/);
  });
});
