import client, { unwrap } from './axiosClient';

export const listStatuses = () => unwrap(client.get('/statuses'));
export const listAllStatuses = () => unwrap(client.get('/admin/statuses'));
export const createStatus = (body) => unwrap(client.post('/admin/statuses', body));
export const updateStatus = (id, body) => unwrap(client.put(`/admin/statuses/${id}`, body));
export const deleteStatus = (id) => unwrap(client.delete(`/admin/statuses/${id}`));
