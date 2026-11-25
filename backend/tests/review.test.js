import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import './setup.js';
import app from '../src/app.js';
import { Recipe } from '../src/models/Recipe.js';

describe('Reviews and Rating Aggregation API', () => {
  let user1Token;
  let user2Token;
  let recipeId;

  beforeEach(async () => {
    const user1 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'User One', email: 'user1@example.com', password: 'Password123!' });
    user1Token = user1.body.token;

    const user2 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'User Two', email: 'user2@example.com', password: 'Password123!' });
    user2Token = user2.body.token;

    const recipeRes = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Apple Pie',
        description: 'Traditional pie with cinnamon.',
        coverUrl: 'https://example.com/pie.jpg',
        cuisine: 'American',
        cookTime: 50,
        servings: 8,
        ingredients: [{ name: 'Apples', qty: 4, unit: 'piece' }],
        steps: [{ order: 1, text: 'Bake pie.' }],
      });
    recipeId = recipeRes.body.recipe._id;
  });

  it('aggregates avgRating and ratingCount accurately when reviews are added', async () => {
    // User 1 gives 5 stars
    const rev1 = await request(app)
      .post(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ rating: 5, comment: 'Outstanding pie!' });

    expect(rev1.status).toBe(200);
    expect(rev1.body.avgRating).toBe(5);
    expect(rev1.body.ratingCount).toBe(1);

    // User 2 gives 4 stars
    const rev2 = await request(app)
      .post(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ rating: 4, comment: 'Very good flavor.' });

    expect(rev2.status).toBe(200);
    expect(rev2.body.avgRating).toBe(4.5);
    expect(rev2.body.ratingCount).toBe(2);

    // Verify in Recipe document
    const updatedRecipe = await Recipe.findById(recipeId);
    expect(updatedRecipe.avgRating).toBe(4.5);
    expect(updatedRecipe.ratingCount).toBe(2);
  });

  it('updates average rating when a user updates their review rating', async () => {
    await request(app)
      .post(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ rating: 2, comment: 'Too sweet.' });

    let rec = await Recipe.findById(recipeId);
    expect(rec.avgRating).toBe(2);

    // User 1 updates their review to 4 stars
    const updateRes = await request(app)
      .post(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ rating: 4, comment: 'Actually much better on second try!' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.avgRating).toBe(4);
    expect(updateRes.body.ratingCount).toBe(1);
  });

  it('handles helpful voting and toggling', async () => {
    const revRes = await request(app)
      .post(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ rating: 5, comment: 'Super helpful comment.' });

    const reviewId = revRes.body.review._id;

    // User 2 votes helpful
    const voteRes = await request(app)
      .post(`/api/reviews/${reviewId}/helpful`)
      .set('Authorization', `Bearer ${user2Token}`);

    expect(voteRes.status).toBe(200);
    expect(voteRes.body.isHelpfulVoted).toBe(true);
    expect(voteRes.body.helpfulCount).toBe(1);

    // User 2 clicks helpful again -> toggles off
    const unvoteRes = await request(app)
      .post(`/api/reviews/${reviewId}/helpful`)
      .set('Authorization', `Bearer ${user2Token}`);

    expect(unvoteRes.status).toBe(200);
    expect(unvoteRes.body.isHelpfulVoted).toBe(false);
    expect(unvoteRes.body.helpfulCount).toBe(0);
  });
});
