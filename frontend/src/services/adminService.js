import { fetchApi } from '../utils/api';

export const adminService = {
  listDepartments: async () =>
    fetchApi('/departments', { method: 'GET' }),

  createDepartment: async (payload) =>
    fetchApi('/departments', { method: 'POST', body: JSON.stringify(payload) }),

  updateDepartment: async (deptId, payload) =>
    fetchApi(`/departments/${encodeURIComponent(deptId)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  deleteDepartment: async (deptId) =>
    fetchApi(`/departments/${encodeURIComponent(deptId)}`, { method: 'DELETE' }),

  listOfficers: async () =>
    fetchApi('/officers', { method: 'GET' }),

  createOfficer: async (payload) =>
    fetchApi('/officers', { method: 'POST', body: JSON.stringify(payload) }),

  updateOfficer: async (username, payload) =>
    fetchApi(`/officers/${encodeURIComponent(username)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  deleteOfficer: async (username) =>
    fetchApi(`/officers/${encodeURIComponent(username)}`, { method: 'DELETE' }),

  listUsers: async () =>
    fetchApi('/users', { method: 'GET' }),

  updateProfile: async (username, updates) =>
    fetchApi(`/users/${encodeURIComponent(username)}/profile`, { method: 'PATCH', body: JSON.stringify(updates) }),

  listAuditLogs: async (limit = 100) =>
    fetchApi(`/audit-logs?limit=${limit}`, { method: 'GET' }),

  listWards: async () =>
    fetchApi('/wards', { method: 'GET' }),

  listNotifications: async (role = null, userId = null) => {
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    if (userId) params.append('user_id', userId);
    const qs = params.toString();
    return fetchApi(`/notifications${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  createNotification: async (payload) =>
    fetchApi('/notifications', { method: 'POST', body: JSON.stringify(payload) }),

  markNotificationRead: async (id) =>
    fetchApi(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }),

  getEscalations: async () =>
    fetchApi('/admin/escalations', { method: 'GET' }),

  acknowledgeEscalation: async (id) =>
    fetchApi(`/admin/escalations/${encodeURIComponent(id)}/acknowledge`, { method: 'PATCH' }),

  getWeights: async () =>
    fetchApi('/admin/weights', { method: 'GET' }),

  getSettings: async () =>
    fetchApi('/admin/settings', { method: 'GET' }),

  updateWeights: async (updates) =>
    fetchApi('/admin/weights', { method: 'PATCH', body: JSON.stringify(updates) }),

  updateSettings: async (updates) =>
    fetchApi('/admin/settings', { method: 'PATCH', body: JSON.stringify(updates) }),
};
