import { describe, expect, it } from 'vitest';
import { describeFollowUp, firstName, formatRelativeTime, greeting, toISODate, todayISO } from '../src/utils/format';

const now = new Date(2026, 11, 17, 15, 30);

describe('greeting', () => {
  it.each([
    [5, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
    [2, 'Good evening'],
  ])('uses the right salutation at %i:00', (hour, expected) => {
    expect(greeting(new Date(2026, 11, 17, hour))).toBe(expected);
  });
});

describe('firstName', () => {
  it('takes the first word and tolerates empty names', () => {
    expect(firstName('  Priya Sharma ')).toBe('Priya');
    expect(firstName('')).toBe('');
    expect(firstName()).toBe('');
  });
});

describe('describeFollowUp', () => {
  it('flags overdue, today and tomorrow, and shows a short date otherwise', () => {
    expect(describeFollowUp('2026-12-16', now)).toEqual({ label: 'Overdue', tone: 'overdue' });
    expect(describeFollowUp('2026-12-17', now)).toEqual({ label: 'Today', tone: 'soon' });
    expect(describeFollowUp('2026-12-18', now)).toEqual({ label: 'Tomorrow', tone: 'soon' });
    expect(describeFollowUp('2026-12-25', now).tone).toBe('later');
  });
});

describe('formatRelativeTime', () => {
  const at = (date) => date.toISOString().slice(0, 19).replace('T', ' ');
  const ago = (ms) => at(new Date(now.getTime() - ms));

  it('describes recent activity in minutes and hours', () => {
    expect(formatRelativeTime(ago(20 * 1000), now)).toBe('Just now');
    expect(formatRelativeTime(ago(12 * 60 * 1000), now)).toBe('12 min ago');
    expect(formatRelativeTime(ago(3 * 60 * 60 * 1000), now)).toBe('3 hr ago');
  });

  it('falls back to days and dates for older activity', () => {
    expect(formatRelativeTime(ago(24 * 60 * 60 * 1000), now)).toBe('Yesterday');
    expect(formatRelativeTime(ago(3 * 24 * 60 * 60 * 1000), now)).toBe('3 days ago');
    expect(formatRelativeTime(ago(30 * 24 * 60 * 60 * 1000), now)).toMatch(/Nov/);
    expect(formatRelativeTime(null, now)).toBe('—');
  });
});

describe('toISODate', () => {
  it('formats local dates as zero-padded YYYY-MM-DD', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toISODate(new Date(2026, 11, 17, 23, 59))).toBe('2026-12-17');
  });

  it('backs todayISO', () => {
    expect(todayISO()).toBe(toISODate(new Date()));
  });
});
