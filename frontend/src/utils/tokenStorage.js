import { STORAGE_KEY } from './constants';

export const getToken = () => localStorage.getItem(STORAGE_KEY);
export const setToken = (token) => localStorage.setItem(STORAGE_KEY, token);
export const clearToken = () => localStorage.removeItem(STORAGE_KEY);
