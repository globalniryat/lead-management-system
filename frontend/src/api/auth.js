import client, { unwrap } from './axiosClient';

export const login = (credentials) => unwrap(client.post('/auth/login', credentials));
export const getCurrentUser = () => unwrap(client.get('/auth/me'));
