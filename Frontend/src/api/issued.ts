import axios from './axios';

export const getIssuedBooks = async (params) => {
  return axios.get('/issued', { params });
};

export const issueBook = async (data) => {
  return axios.post('/issued', data);
};

export const returnBook = async (id) => {
  return axios.put(`/issued/${id}/return`);
};

export const getMyBooks = async () => {
  return axios.get('/my-books');
};
