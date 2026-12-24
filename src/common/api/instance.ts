import axios from 'axios';

const DEFAULT_API_URL = 'http://localhost:5000/api/v1/';

const requestSettings = {
  withCredentials: true,
};

export const baseInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || DEFAULT_API_URL,
  ...requestSettings,
});
