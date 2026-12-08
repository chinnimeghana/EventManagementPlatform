import api from './api';

export const builderService = {
  // Landing Page
  async getLandingPage(eventId) {
    const { data } = await api.get(`/events/${eventId}/landing-page`);
    return data;
  },
  async updateLandingPage(eventId, payload) {
    const { data } = await api.put(`/events/${eventId}/landing-page`, payload);
    return data;
  },
  async previewLandingPage(eventId) {
    const { data } = await api.get(`/events/${eventId}/landing-page/preview`);
    return data;
  },
  async addSection(eventId, payload) {
    const { data } = await api.post(`/events/${eventId}/landing-page/sections`, payload);
    return data;
  },
  async updateSection(eventId, sectionId, payload) {
    const { data } = await api.put(`/events/${eventId}/landing-page/sections/${sectionId}`, payload);
    return data;
  },
  async deleteSection(eventId, sectionId) {
    await api.delete(`/events/${eventId}/landing-page/sections/${sectionId}`);
  },
  async reorderSections(eventId, sectionIds) {
    const { data } = await api.put(`/events/${eventId}/landing-page/sections/reorder`, { sectionIds });
    return data;
  },

  // Dynamic Registration Form
  async getFormFields(eventId) {
    const { data } = await api.get(`/events/${eventId}/form-fields`);
    return data;
  },
  async addFormField(eventId, payload) {
    const { data } = await api.post(`/events/${eventId}/form-fields`, payload);
    return data;
  },
  async updateFormField(eventId, fieldId, payload) {
    const { data } = await api.put(`/events/${eventId}/form-fields/${fieldId}`, payload);
    return data;
  },
  async deleteFormField(eventId, fieldId) {
    await api.delete(`/events/${eventId}/form-fields/${fieldId}`);
  },
  async reorderFormFields(eventId, fieldIds) {
    const { data } = await api.put(`/events/${eventId}/form-fields/reorder`, fieldIds);
    return data;
  },

  // Ticket Categories
  async getTickets(eventId) {
    const { data } = await api.get(`/events/${eventId}/tickets`);
    return data;
  },
  async createTicket(eventId, payload) {
    const { data } = await api.post(`/events/${eventId}/tickets`, payload);
    return data;
  },
  async updateTicket(eventId, ticketId, payload) {
    const { data } = await api.put(`/events/${eventId}/tickets/${ticketId}`, payload);
    return data;
  },
  async deleteTicket(eventId, ticketId) {
    await api.delete(`/events/${eventId}/tickets/${ticketId}`);
  },
};
