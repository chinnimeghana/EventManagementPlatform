import api from './api';

export const authService = {
  async signup(payload) {
    const { data } = await api.post('/auth/signup', payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async adminLogin(payload) {
    const { data } = await api.post('/admin/auth/login', payload);
    return data;
  },
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session even if server token already expired
    }
  },
  async getProfile() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  },
};
