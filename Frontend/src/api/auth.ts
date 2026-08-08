import axios from './axios';

export const loginApi = async (id, password) => {
  return axios.post('/login', { id, password });
};

export const registerApi = async (data) => {
  return axios.post('/register', data);
};

export const logoutApi = async () => {
  return axios.post('/logout');
};

export const getMeApi = async () => {
  return axios.get('/user');
};

export const getAdminStatsApi = async () => {
  return axios.get('/admin/stats');
};

export const getStudentStatsApi = async () => {
  return axios.get('/student/stats');
};
