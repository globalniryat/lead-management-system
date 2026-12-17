import client, { unwrap } from './axiosClient';

export const listUsers = (params) => unwrap(client.get('/admin/users', { params }));
export const createUser = (body) => unwrap(client.post('/admin/users', body));
export const updateUser = (id, body) => unwrap(client.put(`/admin/users/${id}`, body));
export const setUserActive = (id, isActive) =>
  unwrap(client.patch(`/admin/users/${id}/status`, { is_active: isActive }));
