import client, { unwrap } from './axiosClient';

export const getDashboard = () => unwrap(client.get('/dashboard'));
