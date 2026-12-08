import api from './api';

export const eventService = {
  async getDashboardSummary() {
    const { data } = await api.get('/dashboard/summary');
    return data;
  },
  async listEvents() {
    const { data } = await api.get('/events');
    return data;
  },
  async getEvent(eventId) {
    const { data } = await api.get(`/events/${eventId}`);
    return data;
  },
  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data;
  },
  async updateEvent(eventId, payload) {
    const { data } = await api.put(`/events/${eventId}`, payload);
    return data;
  },
  async deleteEvent(eventId) {
    await api.delete(`/events/${eventId}`);
  },
  async cancelEvent(eventId) {
    const { data } = await api.post(`/events/${eventId}/cancel`);
    return data;
  },
  async publishEvent(eventId) {
    const { data } = await api.post(`/events/${eventId}/publish`);
    return data;
  },
  async unpublishEvent(eventId) {
    const { data } = await api.post(`/events/${eventId}/unpublish`);
    return data;
  },
  async closeRegistrations(eventId) {
    const { data } = await api.post(`/events/${eventId}/close-registrations`);
    return data;
  },
  async openRegistrations(eventId) {
    const { data } = await api.post(`/events/${eventId}/open-registrations`);
    return data;
  },
  async getEventStats(eventId) {
    const { data } = await api.get(`/events/${eventId}/stats`);
    return data;
  },
  async getParticipants(eventId, params = {}) {
    const { data } = await api.get(`/events/${eventId}/participants`, { params });
    return data;
  },
  async exportParticipantsCsv(eventId, params = {}) {
    const response = await api.get(`/events/${eventId}/participants/export`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
