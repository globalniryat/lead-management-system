export const ROLES = { ADMIN: 'admin', USER: 'user' };

export const STORAGE_KEY = 'lms.token';

export const ROUTES = {
  login: '/login',
  home: '/',
  dashboard: '/dashboard',
  leads: '/leads',
  leadNew: '/leads/new',
  leadView: '/leads/:id',
  leadEdit: '/leads/:id/edit',
  import: '/import',
  users: '/users',
  statuses: '/statuses',
};

export const leadPath = (id) => `/leads/${id}`;
export const leadsByStatusPath = (statusId) => `/leads?status_id=${statusId}`;
export const leadEditPath = (id) => `/leads/${id}/edit`;

export const DEFAULT_COUNTRY_CODE = '+91';
export const DEFAULT_PER_PAGE = 10;
export const PER_PAGE_OPTIONS = [10, 25, 50];
export const SEARCH_DEBOUNCE_MS = 400;
export const PASSWORD_MIN_LENGTH = 8;
export const MESSAGE_MAX_LENGTH = 2000;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const IMPORT_HEADERS = ['name', 'country_code', 'phone', 'status'];
export const IMPORT_EXTENSIONS = ['.csv', '.xlsx'];
export const EXPORT_FORMATS = [
  { value: 'csv', label: 'CSV (.csv)' },
  { value: 'xlsx', label: 'Excel (.xlsx)' },
];
