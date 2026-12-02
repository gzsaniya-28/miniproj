import { fetchApi } from '../utils/api';

export const authService = {
  login: async (username, password) => {
    return await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  signup: async (username, password, role, departmentName = null) => {
    return await fetchApi('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
        role,
        department_name: departmentName || undefined,
      }),
    });
  },

  me: async () => {
    return await fetchApi('/auth/me', {
      method: 'GET',
    });
  },
};
