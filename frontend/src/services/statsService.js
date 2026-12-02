import { fetchApi } from '../utils/api';

export const statsService = {
  getStats: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.user_id) params.append('user_id', filters.user_id);
    const qs = params.toString();
    return await fetchApi(`/stats${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  getDepartmentMetrics: async () => {
    const stats = await statsService.getStats();
    return stats?.department_metrics || [];
  },

  triggerMonitoring: async () => {
    return await fetchApi('/monitoring/check', {
      method: 'POST',
    });
  },
};
