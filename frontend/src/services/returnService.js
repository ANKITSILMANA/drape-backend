import api from './api';

export const returnService = {
  async cancelOrder(orderId, reason) {
    const res = await api.post(`/returns/${orderId}/cancel`, { reason });
    return res.data;
  },

  async requestReturn(orderId, { type, reason }) {
    const res = await api.post(`/returns/${orderId}/return`, { type, reason });
    return res.data;
  },

  async getMyRequests() {
    const res = await api.get('/returns/my-requests');
    return res.data;
  }
};
