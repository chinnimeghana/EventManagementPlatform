import api from './api';

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  async getOrganizations() {
    const { data } = await api.get('/admin/organizations');
    return data;
  },
  async activateOrganization(orgId) {
    const { data } = await api.patch(`/admin/organizations/${orgId}/activate`);
    return data;
  },
  async deactivateOrganization(orgId) {
    const { data } = await api.patch(`/admin/organizations/${orgId}/deactivate`);
    return data;
  },
  async getEvents() {
    const { data } = await api.get('/admin/events');
    return data;
  },
  async takeDownEvent(eventId) {
    const { data } = await api.patch(`/admin/events/${eventId}/take-down`);
    return data;
  },
  async restoreEvent(eventId) {
    const { data } = await api.patch(`/admin/events/${eventId}/restore`);
    return data;
  },
};
