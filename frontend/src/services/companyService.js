import api from './api';

export const companyService = {
  getAllCompanies: async () => {
    const response = await api.get('/companies');
    return response.data;
  },

  getCompanyById: async (id) => {
    const response = await api.get(`/companies/${id}`);
    return response.data;
  },

  createCompany: async (data) => {
    const response = await api.post('/companies', data);
    return response.data;
  },

  updateCompany: async (id, data) => {
    const response = await api.put(`/companies/${id}`, data);
    return response.data;
  },

  deleteCompany: async (id) => {
    await api.delete(`/companies/${id}`);
  },

  verifyCompany: async (id) => {
    await api.post(`/companies/${id}/verify`);
  },

  searchCompanies: async (name) => {
    const response = await api.get('/companies/search', { params: { name } });
    return response.data;
  }
};