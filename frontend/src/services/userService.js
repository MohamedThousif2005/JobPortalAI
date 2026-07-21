import api from './api';

export const userService = {
  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },

  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  blockUser: async (id) => {
    await api.post(`/users/${id}/block`);
  },

  unblockUser: async (id) => {
    await api.post(`/users/${id}/unblock`);
  },

  deleteUser: async (id) => {
    await api.delete(`/users/${id}`);
  },

  getPendingRegistrations: async () => {
    const response = await api.get('/admin/registrations/pending');
    return response.data;
  },

  approveRegistration: async (id) => {
    await api.put(`/admin/registrations/${id}/approve`);
  },

  rejectRegistration: async (id, reason) => {
    await api.put(`/admin/registrations/${id}/reject`, { reason });
  },

  getAdminStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  }
};