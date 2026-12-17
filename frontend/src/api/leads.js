import { filenameFromDisposition } from '../utils/download';
import client, { unwrap } from './axiosClient';
import { readBlobError } from './errors';

export const listLeads = (params) => unwrap(client.get('/leads', { params }));
export const getLead = (id) => unwrap(client.get(`/leads/${id}`));
export const createLead = (body) => unwrap(client.post('/leads', body));
export const updateLead = (id, body) => unwrap(client.put(`/leads/${id}`, body));
export const deleteLead = (id) => unwrap(client.delete(`/leads/${id}`));
export const listLeadUpdates = (id) => unwrap(client.get(`/leads/${id}/updates`));
export const addLeadUpdate = (id, body) => unwrap(client.post(`/leads/${id}/updates`, body));

export const exportLeads = (params, format) =>
  client
    .get('/leads/export', { params: { ...params, format }, responseType: 'blob' })
    .then((response) => ({
      blob: response.data,
      filename: filenameFromDisposition(response.headers['content-disposition'], `leads-export.${format}`),
    }))
    .catch(async (error) => {
      throw await readBlobError(error);
    });

export function importLeads(file) {
  const body = new FormData();
  body.append('file', file);
  return unwrap(client.post('/leads/import', body));
}
