import api from './api.js';

export const recipeService = {
  async getRecipes(params = {}) {
    const res = await api.get('/recipes', { params });
    return res.data;
  },

  async getRecipeByIdOrSlug(id) {
    const res = await api.get(`/recipes/${id}`);
    return res.data;
  },

  async createRecipe(data) {
    const res = await api.post('/recipes', data);
    return res.data;
  },

  async updateRecipe(id, data) {
    const res = await api.put(`/recipes/${id}`, data);
    return res.data;
  },

  async deleteRecipe(id) {
    const res = await api.delete(`/recipes/${id}`);
    return res.data;
  },

  async likeRecipe(id) {
    const res = await api.post(`/recipes/${id}/like`);
    return res.data;
  },

  async unlikeRecipe(id) {
    const res = await api.delete(`/recipes/${id}/like`);
    return res.data;
  },

  async getFeed(cursor = null) {
    const params = cursor ? { cursor } : {};
    const res = await api.get('/feed', { params });
    return res.data;
  },
};
