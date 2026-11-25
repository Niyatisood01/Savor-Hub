import api from './api.js';

export const userService = {
  async getUserProfile(userId) {
    const res = await api.get(`/users/${userId}`);
    return res.data;
  },

  async updateProfile(data) {
    const res = await api.put('/users/me', data);
    return res.data;
  },

  async followUser(userId) {
    const res = await api.post(`/users/${userId}/follow`);
    return res.data;
  },

  async unfollowUser(userId) {
    const res = await api.delete(`/users/${userId}/follow`);
    return res.data;
  },
};
