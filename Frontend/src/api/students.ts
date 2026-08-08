import axios from './axios';

export const getStudents = async () => {
  return axios.get('/students');
};

export const getStudent = async (id) => {
  return axios.get(`/students/${id}`);
};

export const suspendStudent = async (id) => {
  return axios.put(`/students/${id}/suspend`);
};

export const activateStudent = async (id) => {
  return axios.put(`/students/${id}/activate`);
};
