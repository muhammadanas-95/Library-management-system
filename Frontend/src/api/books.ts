import axios from './axios';

export const getBooks = async (params) => {
  return axios.get('/books', { params });
};

export const getBook = async (id) => {
  return axios.get(`/books/${id}`);
};

export const addBook = async (data) => {
  return axios.post('/books', data);
};

export const updateBook = async (id, data) => {
  if (data instanceof FormData) {
    return axios.post(`/books/${id}`, data);
  }
  return axios.put(`/books/${id}`, data);
};

export const deleteBook = async (id) => {
  return axios.delete(`/books/${id}`);
};
