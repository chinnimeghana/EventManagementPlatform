import api from './api';

export const publicService = {
  async getPublishedEvents() {
    const { data } = await api.get('/public/events');
    return data;
  },
  async getEventBySlug(slug) {
    const { data } = await api.get(`/public/events/${slug}`);
    return data;
  },
  async registerParticipant(slug, payload) {
    const { data } = await api.post(`/public/events/${slug}/register`, payload);
    return data;
  },
  async getConfirmation(registrationCode) {
    const { data } = await api.get(`/public/registrations/${registrationCode}`);
    return data;
  },
};
