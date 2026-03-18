import api from './api';

export const orderService = {
  async create(data) {
    const res = await api.post('/orders', data);
    return res.data;
  },

  async getMyOrders() {
    // Add timestamp to bust browser cache on every call
    const res = await api.get('/orders/my-orders', {
      params: { _t: Date.now() },
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' }
    });
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  // Admin
  async getAll(params = {}) {
    const res = await api.get('/orders', { params });
    return res.data;
  },

  async updateStatus(id, status) {
    const res = await api.put(`/orders/${id}/status`, { status });
    return res.data;
  }
};
