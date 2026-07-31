import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set) => ({
  admin: JSON.parse(localStorage.getItem('adminUser')) || null,
  token: localStorage.getItem('adminToken') || null,
  isAuthenticated: !!localStorage.getItem('adminToken'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/admin-login', { email, password });
      if (res.data.success) {
        const { token, admin } = res.data.data;
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminUser', JSON.stringify(admin));
        set({ admin, token, isAuthenticated: true, loading: false });
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Admin login failed. Invalid parameters.';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    set({ admin: null, token: null, isAuthenticated: false });
  }
}));

export default useAuthStore;
