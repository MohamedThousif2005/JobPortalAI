import api from './api';

export const jobService = {
  getJobs: async (params = {}) => {
    const response = await api.get('/jobs', { params });
    return response.data;
  },

  searchJobs: async (keyword, params = {}) => {
    const response = await api.get('/jobs/search', { params: { keyword, ...params } });
    return response.data;
  },

  filterJobs: async (filters, params = {}) => {
    const response = await api.get('/jobs/filter', { params: { ...filters, ...params } });
    return response.data;
  },

  getFeaturedJobs: async () => {
    const response = await api.get('/jobs/featured');
    return response.data;
  },

  getJobById: async (id) => {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },

  createJob: async (data) => {
    const response = await api.post('/jobs', data);
    return response.data;
  },

  updateJob: async (id, data) => {
    const response = await api.put(`/jobs/${id}`, data);
    return response.data;
  },

  deleteJob: async (id) => {
    await api.delete(`/jobs/${id}`);
  }
};