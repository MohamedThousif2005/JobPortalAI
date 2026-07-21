import api from './api';

export const resumeService = {
  getResumes: async () => {
    const response = await api.get('/resumes');
    return response.data;
  },

  getResumeById: async (id) => {
    const response = await api.get(`/resumes/${id}`);
    return response.data;
  },

  uploadResume: async (formData) => {
    const response = await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteResume: async (id) => {
    await api.delete(`/resumes/${id}`);
  },

  setCurrentResume: async (id) => {
    const response = await api.post(`/resumes/${id}/set-current`);
    return response.data;
  }
};