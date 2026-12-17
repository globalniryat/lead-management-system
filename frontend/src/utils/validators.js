import { IMPORT_EXTENSIONS, MAX_IMPORT_BYTES, MESSAGE_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './constants';
import { todayISO } from './format';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COUNTRY_CODE_PATTERN = /^\+\d{1,4}$/;
const PHONE_PATTERN = /^\d{6,15}$/;

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

export function normalizeCountryCode(value) {
  const text = String(value ?? '').trim();
  const digits = text.replace(/^\+/, '');
  return /^\d{1,4}$/.test(digits) ? `+${digits}` : text;
}

// Same characters the API strips before validating a phone number.
export const normalizePhone = (value) => String(value ?? '').replace(/[\s\-().]/g, '');

export function validateLogin({ email, password }) {
  const errors = {};
  if (isBlank(email)) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  if (isBlank(password)) errors.password = 'Password is required';
  return errors;
}

export function validateLead({ name, country_code, phone, status_id }) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Name is required';
  if (isBlank(country_code)) errors.country_code = 'Required';
  else if (!COUNTRY_CODE_PATTERN.test(normalizeCountryCode(country_code))) errors.country_code = 'Use 1-4 digits, e.g. +91';
  if (isBlank(phone)) errors.phone = 'Phone is required';
  else if (!PHONE_PATTERN.test(normalizePhone(phone))) errors.phone = 'Phone must be 6-15 digits';
  if (isBlank(status_id)) errors.status_id = 'Select a status';
  return errors;
}

export function validateUpdate({ status_id, message, next_interaction_date }) {
  const errors = {};
  if (isBlank(status_id)) errors.status_id = 'Select a status';
  if (isBlank(message)) errors.message = 'Message is required';
  else if (message.length > MESSAGE_MAX_LENGTH) errors.message = `Keep it under ${MESSAGE_MAX_LENGTH} characters`;
  if (next_interaction_date && next_interaction_date < todayISO()) {
    errors.next_interaction_date = 'Date cannot be in the past';
  }
  return errors;
}

export function validateUser({ name, email, password, role }, { isEdit = false } = {}) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Name is required';
  if (isBlank(email)) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  if (isBlank(role)) errors.role = 'Select a role';
  if (isBlank(password)) {
    if (!isEdit) errors.password = 'Password is required';
  } else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `At least ${PASSWORD_MIN_LENGTH} characters`;
  }
  return errors;
}

export function validateStatus({ name, sort_order }) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Name is required';
  if (!isBlank(sort_order) && !/^\d+$/.test(String(sort_order).trim())) errors.sort_order = 'Use a whole number';
  return errors;
}

export function validateImportFile(file) {
  const name = file.name.toLowerCase();
  if (!IMPORT_EXTENSIONS.some((extension) => name.endsWith(extension))) return 'Choose a .csv or .xlsx file.';
  if (file.size > MAX_IMPORT_BYTES) return `The file is larger than ${MAX_IMPORT_BYTES / (1024 * 1024)} MB.`;
  return '';
}
