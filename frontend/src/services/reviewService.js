import api from './api.js';

export const reviewService = {
  async getRecipeReviews(recipeId) {
    const res = await api.get(`/recipes/${recipeId}/reviews`);
    return res.data;
  },

  async addOrUpdateReview(recipeId, data) {
    const res = await api.post(`/recipes/${recipeId}/reviews`, data);
    return res.data;
  },

  async updateReview(reviewId, data) {
    const res = await api.put(`/reviews/${reviewId}`, data);
    return res.data;
  },

  async deleteReview(reviewId) {
    const res = await api.delete(`/reviews/${reviewId}`);
    return res.data;
  },

  async voteHelpful(reviewId) {
    const res = await api.post(`/reviews/${reviewId}/helpful`);
    return res.data;
  },
};
