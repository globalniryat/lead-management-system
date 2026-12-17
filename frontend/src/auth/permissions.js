import { ROLES } from '../utils/constants';

export const isAdmin = (user) => user?.role === ROLES.ADMIN;

export const canModifyLead = (user, lead) => Boolean(user && lead && (isAdmin(user) || String(lead.created_by) === String(user.id)));
