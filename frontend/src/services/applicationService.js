import api from './api';

export const applicationService = {
  applyToJob: async (data) => {
    const response = await api.post('/applications', data);
    return response.data;
  },

  getMyApplications: async (params = {}) => {
    const response = await api.get('/applications', { params });
    return response.data;
  },

  getApplicationById: async (id) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  updateApplicationStatus: async (id, status) => {
    const response = await api.put(`/applications/${id}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  getApplicationsByJob: async (jobId, params = {}) => {
    const response = await api.get(`/applications/job/${jobId}`, { params });
    return response.data;
  }
};