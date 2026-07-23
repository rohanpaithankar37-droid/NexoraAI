import axios from 'axios';
import { store } from '../store';
import { setCredentials, localLogout } from '../store/authSlice';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const state = store.getState().auth;
      const savedRefreshToken = state.refreshToken;
      
      if (!savedRefreshToken) {
        store.dispatch(localLogout());
        return Promise.reject(error);
      }
      
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken: savedRefreshToken
        });
        
        const { accessToken, refreshToken, user } = response.data;
        store.dispatch(setCredentials({ accessToken, refreshToken, user }));
        
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        store.dispatch(localLogout());
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  profile: () => api.get('/auth/profile'),
  changePassword: (data) => api.put('/auth/change-password', data),
  refreshToken: (data) => api.post('/auth/refresh-token', data)
};

export const datasetAPI = {
  upload: (formData) => api.post('/datasets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/datasets'),
  getById: (id) => api.get(`/datasets/${id}`),
  delete: (id) => api.delete(`/datasets/${id}`)
};

export const predictAPI = {
  sales: (data) => api.post('/predict/sales', data),
  segment: (data) => api.post('/predict/segment', data),
  anomaly: (data) => api.post('/predict/anomaly', data)
};

export const analyticsAPI = {
  run: (datasetId) => api.post('/analytics/run', { datasetId }),
  getAnalytics: (datasetId) => api.get(`/analytics/${datasetId}`),
  getSummary: (datasetId) => api.get(`/analytics/summary/${datasetId}`),
  getCharts: (datasetId) => api.get(`/analytics/charts/${datasetId}`),
  getQuality: (datasetId) => api.get(`/analytics/quality/${datasetId}`)
};

export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getCharts: () => api.get('/dashboard/charts'),
  getInsights: () => api.get('/dashboard/insights'),
  getActivityLogs: () => api.get('/dashboard/activity-logs'),
  getNotifications: () => api.get('/dashboard/notifications'),
  markNotificationRead: (id) => api.put(`/dashboard/notifications/${id}/read`)
};

export const modelAPI = {
  train: (data) => api.post('/models/train', data),
  getHistory: () => api.get('/models/history'),
  compare: () => api.get('/models/compare'),
  deploy: (id) => api.put(`/models/${id}/deploy`),
  predict: (id, formData) => api.post(`/models/${id}/predict`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const saasAPI = {
  getOrgs: () => api.get('/saas/orgs'),
  createOrg: (data) => api.post('/saas/orgs', data),
  getWorkspaces: () => api.get('/saas/workspaces'),
  createWorkspace: (data) => api.post('/saas/workspaces', data),
  getTeams: () => api.get('/saas/teams'),
  createTeam: (data) => api.post('/saas/teams', data),
  addTeamMember: (id, data) => api.post(`/saas/teams/${id}/members`, data),
  getSubscription: () => api.get('/saas/billing/subscription'),
  updateSubscription: (data) => api.put('/saas/billing/subscription', data),
  getApiKeys: () => api.get('/saas/apikeys'),
  generateApiKey: (data) => api.post('/saas/apikeys', data),
  revokeApiKey: (id) => api.delete(`/saas/apikeys/${id}`),
  getAuditLogs: () => api.get('/saas/audit-logs')
};

export const collaborationAPI = {
  createComment: (data) => api.post('/collaboration/comments', data),
  getComments: (targetId) => api.get(`/collaboration/comments/${targetId}`),
  createTask: (data) => api.post('/collaboration/tasks', data),
  getTasks: () => api.get('/collaboration/tasks'),
  updateTask: (id, data) => api.put(`/collaboration/tasks/${id}`, data),
  createWorkflow: (data) => api.post('/collaboration/workflows', data),
  getWorkflows: () => api.get('/collaboration/workflows')
};

export const healthAPI = {
  getMetrics: () => api.get('/health/system-metrics')
};

export const securityAPI = {
  getSessions: () => api.get('/security/sessions'),
  revokeSession: (id) => api.delete(`/security/sessions/${id}`),
  getAlerts: () => api.get('/security/alerts'),
  getCompliance: () => api.get('/security/compliance')
};

export const agentAPI = {
  getAgents: () => api.get('/agents'),
  toggleAgent: (id, status) => api.put(`/agents/${id}/toggle`, { status }),
  getWorkflows: () => api.get('/agents/workflows'),
  createWorkflow: (data) => api.post('/agents/workflows', data),
  getRecommendations: () => api.get('/agents/recommendations')
};

export const enterpriseAPI = {
  getIntegrations: () => api.get('/enterprise/integrations'),
  toggleIntegration: (id, status) => api.put(`/enterprise/integrations/${id}`, { status }),
  getExecutiveDashboard: () => api.get('/enterprise/executive-dashboard'),
  registerPushToken: (data) => api.post('/enterprise/notifications/token', data)
};

export const aiAPI = {
  chat: (data) => api.post('/ai/chat', data),
  getConversations: () => api.get('/ai/conversations'),
  generateReport: (data) => api.post('/ai/reports', data)
};

export const reportAPI = {
  generate: (data) => api.post('/report/generate', data, {
    responseType: 'blob'
  })
};

export { API_BASE_URL };
export default api;
