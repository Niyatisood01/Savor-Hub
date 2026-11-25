import api from './api.js';

export const collectionService = {
  async getCollections() {
    const res = await api.get('/collections');
    return res.data;
  },

  async getCollectionById(id) {
    const res = await api.get(`/collections/${id}`);
    return res.data;
  },

  async createCollection(data) {
    const res = await api.post('/collections', data);
    return res.data;
  },

  async addRecipeToCollection(collectionId, recipeId) {
    const res = await api.post(`/collections/${collectionId}/recipes`, { recipeId });
    return res.data;
  },

  async removeRecipeFromCollection(collectionId, recipeId) {
    const res = await api.delete(`/collections/${collectionId}/recipes/${recipeId}`);
    return res.data;
  },

  async deleteCollection(collectionId) {
    const res = await api.delete(`/collections/${collectionId}`);
    return res.data;
  },
};
