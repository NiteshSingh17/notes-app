import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error?.message ||
      err.response?.data?.error ||
      err.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const ingestItem = (data) => api.post('/items/ingest', data).then((r) => r.data);

export const getItems = (page = 1, limit = 20) =>
  api.get('/items', { params: { page, limit } }).then((r) => r.data);

export const deleteItem = (id) => api.delete(`/items/${id}`);

export const queryContent = (question) => api.post('/query', { question }).then((r) => r.data);
