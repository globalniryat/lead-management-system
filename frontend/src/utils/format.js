const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatDateTime(value) {
  if (!value) return '—';
  return dateTimeFormat.format(new Date(`${value.replace(' ', 'T')}Z`));
}

export const formatPhone = (lead) => `${lead.country_code} ${lead.phone}`;

export function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const todayISO = () => toISODate(new Date());

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

const shortDateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const parseDate = (value) => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
};

export function formatShortDate(value) {
  if (!value) return '—';
  const date = parseDate(value);
  return date.getFullYear() === new Date().getFullYear() ? shortDateFormat.format(date) : dateFormat.format(date);
}

export function describeFollowUp(value, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((parseDate(value) - today) / DAY);
  if (days < 0) return { label: 'Overdue', tone: 'overdue' };
  if (days === 0) return { label: 'Today', tone: 'soon' };
  if (days === 1) return { label: 'Tomorrow', tone: 'soon' };
  return { label: formatShortDate(value), tone: 'later' };
}

export function formatRelativeTime(value, now = new Date()) {
  if (!value) return '—';
  const then = new Date(`${value.replace(' ', 'T')}Z`);
  const elapsed = now - then;
  if (elapsed < MINUTE) return 'Just now';
  if (elapsed < 60 * MINUTE) return `${Math.floor(elapsed / MINUTE)} min ago`;
  if (elapsed < DAY && then.getDate() === now.getDate()) return `${Math.floor(elapsed / (60 * MINUTE))} hr ago`;
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(then.getFullYear(), then.getMonth(), then.getDate())) / DAY);
  if (days === 1) return 'Yesterday';
  if (days > 1 && days < 7) return `${days} days ago`;
  return formatShortDate(toISODate(then));
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const firstName = (name = '') => name.trim().split(/\s+/)[0] ?? '';
