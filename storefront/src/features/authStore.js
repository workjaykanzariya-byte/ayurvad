import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Invalid credentials.';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  register: async (name, email, phone, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  otpRequest: async (phone) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/otp-request', { phone });
      set({ loading: false });
      return { success: true, otp: res.data.data?.otp }; // Return OTP in dev for test ease
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP request failed.';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  otpVerify: async (phone, otp) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/otp-verify', { phone, otp });
      if (res.data.success) {
        const { token, user } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true, loading: false });
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP verification failed.';
      set({ error: msg, loading: false });
      return { success: false, message: msg };
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error('Logout error', e);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

export default useAuthStore;
