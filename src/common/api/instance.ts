import axios from 'axios';

const requestSettings = {
  withCredentials: true,
};

export const baseInstance = axios.create({
  baseURL: 'http://localhost:5000/api/v1/',
  ...requestSettings,
});
