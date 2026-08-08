import axios from './axios';

export const getFines = async () => {
  return axios.get('/fines');
};

export const markFinePaid = async (id) => {
  return axios.put(`/fines/${id}/pay`);
};

export const getMyFines = async () => {
  return axios.get('/my-fines');
};
