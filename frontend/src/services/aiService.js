import api from './api';

// Each method returns the full AIResponse object:
// { success: boolean, message: string, data: <actual AI payload> }
export const aiService = {
  analyzeResume: async (resumeId) => {
    const response = await api.post('/ai/resume/analyze', { resumeId });
    return response; // response.data is the AIResponse wrapper
  },

  analyzeJobMatch: async (resumeId, jobId) => {
    const response = await api.post('/ai/job/match', { resumeId, jobId });
    return response;
  },

  generateInterviewQuestions: async (data) => {
    const response = await api.post('/ai/interview/questions', data);
    return response;
  },

  evaluateMockInterview: async (data) => {
    const response = await api.post('/ai/mock-interview/evaluate', data);
    return response;
  },

  generateCareerRoadmap: async (data) => {
    const response = await api.post('/ai/roadmap/generate', data);
    return response;
  },

  buildResume: async (data) => {
    const response = await api.post('/ai/resume/build', data);
    return response;
  },

  generateLearningRoadmap: async (data) => {
    const response = await api.post('/ai/roadmap/learning/generate', data);
    return response;
  },

  getActiveRoadmap: async () => {
    const response = await api.get('/ai/roadmap/active');
    return response;
  },

  completeRoadmapDay: async (dayId) => {
    const response = await api.put(`/ai/roadmap/days/${dayId}/complete`);
    return response;
  },

  incompleteRoadmapDay: async (dayId) => {
    const response = await api.put(`/ai/roadmap/days/${dayId}/incomplete`);
    return response;
  },

  getCompletionDetails: async (roadmapId) => {
    const response = await api.get(`/ai/roadmap/${roadmapId}/completion-details`);
    return response;
  },

  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response;
  },

  getUnreadNotificationsCount: async () => {
    const response = await api.get('/notifications/unread-count');
    return response;
  },

  markNotificationAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response;
  },

  markAllNotificationsAsRead: async () => {
    const response = await api.put('/notifications/read-all');
    return response;
  }
};