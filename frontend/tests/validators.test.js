import { describe, expect, it, vi } from 'vitest';
import {
  normalizeCountryCode,
  normalizePhone,
  validateImportFile,
  validateLead,
  validateLogin,
  validateStatus,
  validateUpdate,
  validateUser,
} from '../src/utils/validators';

describe('normalizeCountryCode', () => {
  it('adds a plus when missing and keeps it when present', () => {
    expect(normalizeCountryCode('91')).toBe('+91');
    expect(normalizeCountryCode(' +91 ')).toBe('+91');
  });

  it('leaves invalid input untouched so validation can reject it', () => {
    expect(normalizeCountryCode('abc')).toBe('abc');
    expect(normalizeCountryCode('12345')).toBe('12345');
  });
});

describe('normalizePhone', () => {
  it('strips spaces and dashes', () => {
    expect(normalizePhone('98765 432-10')).toBe('9876543210');
  });

  it('strips parentheses and dots exactly like the API does', () => {
    expect(normalizePhone('(982) 001-1001')).toBe('9820011001');
    expect(normalizePhone('98.200.11001')).toBe('9820011001');
  });
});

describe('validateLogin', () => {
  it('requires a valid email and a password', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({ email: 'Email is required', password: 'Password is required' });
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toMatch(/valid email/);
    expect(validateLogin({ email: 'a@b.co', password: 'x' })).toEqual({});
  });
});

describe('validateLead', () => {
  const valid = { name: 'Jane', country_code: '+91', phone: '9876543210', status_id: 1 };

  it('accepts a valid lead, with or without the plus sign', () => {
    expect(validateLead(valid)).toEqual({});
    expect(validateLead({ ...valid, country_code: '91' })).toEqual({});
  });

  it('flags missing required fields', () => {
    expect(Object.keys(validateLead({ name: '', country_code: '', phone: '', status_id: '' }))).toEqual([
      'name',
      'country_code',
      'phone',
      'status_id',
    ]);
  });

  it('enforces country code and phone formats', () => {
    expect(validateLead({ ...valid, country_code: '+12345' }).country_code).toBeDefined();
    expect(validateLead({ ...valid, phone: '12345' }).phone).toMatch(/6-15/);
    expect(validateLead({ ...valid, phone: '1234567890123456' }).phone).toBeDefined();
    expect(validateLead({ ...valid, phone: '98a4567890' }).phone).toBeDefined();
  });
});

describe('validateUpdate', () => {
  it('requires status and message', () => {
    expect(Object.keys(validateUpdate({ status_id: '', message: ' ', next_interaction_date: '' }))).toEqual(['status_id', 'message']);
  });

  it('rejects past dates but allows today and the future', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 5, 15, 12));
    const base = { status_id: 1, message: 'Called' };
    expect(validateUpdate({ ...base, next_interaction_date: '2030-06-14' }).next_interaction_date).toBeDefined();
    expect(validateUpdate({ ...base, next_interaction_date: '2030-06-15' })).toEqual({});
    expect(validateUpdate({ ...base, next_interaction_date: '2030-07-01' })).toEqual({});
    vi.useRealTimers();
  });
});

describe('validateUser', () => {
  const valid = { name: 'Sam', email: 'sam@example.com', password: 'Passw0rd!', role: 'user' };

  it('requires a password of at least 8 characters on create', () => {
    expect(validateUser({ ...valid, password: '' }).password).toBeDefined();
    expect(validateUser({ ...valid, password: 'short' }).password).toBeDefined();
    expect(validateUser(valid)).toEqual({});
  });

  it('makes the password optional on edit but still checks its length', () => {
    expect(validateUser({ ...valid, password: '' }, { isEdit: true })).toEqual({});
    expect(validateUser({ ...valid, password: 'short' }, { isEdit: true }).password).toBeDefined();
  });
});

describe('validateStatus', () => {
  it('requires a name and a whole-number order', () => {
    expect(validateStatus({ name: '', sort_order: '' }).name).toBeDefined();
    expect(validateStatus({ name: 'New', sort_order: '2.5' }).sort_order).toBeDefined();
    expect(validateStatus({ name: 'New', sort_order: '' })).toEqual({});
  });
});

describe('validateLead phone formatting', () => {
  it('accepts a phone typed with punctuation', () => {
    expect(validateLead({ name: 'Jane', country_code: '+91', phone: '(982) 001-1001', status_id: 1 })).toEqual({});
  });
});

describe('validateImportFile', () => {
  const file = (name, size = 10) => ({ name, size });

  it('accepts csv and xlsx files regardless of case', () => {
    expect(validateImportFile(file('leads.csv'))).toBe('');
    expect(validateImportFile(file('LEADS.XLSX'))).toBe('');
  });

  it('rejects other file types', () => {
    expect(validateImportFile(file('leads.txt'))).toBe('Choose a .csv or .xlsx file.');
    expect(validateImportFile(file('leads.xls'))).toBe('Choose a .csv or .xlsx file.');
  });

  it('rejects files over 2 MB', () => {
    expect(validateImportFile(file('leads.csv', 2 * 1024 * 1024 + 1))).toBe('The file is larger than 2 MB.');
    expect(validateImportFile(file('leads.csv', 2 * 1024 * 1024))).toBe('');
  });
});
