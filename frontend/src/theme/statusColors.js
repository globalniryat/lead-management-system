const STATUS_COLORS = {
  new: '#007aff',
  contacted: '#5856d6',
  interested: '#30b0c7',
  'follow-up': '#ff9500',
  converted: '#34c759',
  'not interested': '#ff3b30',
};

const FALLBACK_COLORS = ['#007aff', '#5856d6', '#30b0c7', '#ff9500', '#34c759', '#af52de', '#ff2d55'];

export function statusColor(name = '') {
  const key = name.trim().toLowerCase();
  if (STATUS_COLORS[key]) return STATUS_COLORS[key];
  const hash = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length];
}
