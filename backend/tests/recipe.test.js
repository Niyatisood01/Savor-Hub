import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import './setup.js';
import app from '../src/app.js';

describe('Recipe API', () => {
  let userToken;
  let otherUserToken;

  beforeEach(async () => {
    const userRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Chef One',
        email: 'chef1@example.com',
        password: 'Password123!',
      });
    userToken = userRes.body.token;

    const otherRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Chef Two',
        email: 'chef2@example.com',
        password: 'Password123!',
      });
    otherUserToken = otherRes.body.token;
  });

  const sampleRecipe = {
    title: 'Homemade Margherita Pizza',
    description: 'Crispy crust and fresh basil leaves with mozzarella.',
    coverUrl: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143',
    cuisine: 'Italian',
    diet: 'Vegetarian',
    cookTime: 30,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Flour', qty: 500, unit: 'g' },
      { name: 'Yeast', qty: 7, unit: 'g' },
    ],
    steps: [
      { order: 1, text: 'Mix ingredients and let rise.' },
      { order: 2, text: 'Bake at 500F for 8 minutes.' },
    ],
    tags: ['Pizza', 'Italian', 'Baking'],
  };

  it('creates a new recipe with generated slug and ordered steps', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send(sampleRecipe);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.recipe.title).toBe(sampleRecipe.title);
    expect(res.body.recipe.slug).toBeDefined();
    expect(res.body.recipe.steps.length).toBe(2);
    expect(res.body.recipe.steps[0].order).toBe(1);
    expect(res.body.recipe.steps[1].order).toBe(2);
  });

  it('rejects recipe creation if missing required fields', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Incomplete Recipe',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('filters recipes by cuisine, diet, and maxTime', async () => {
    await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send(sampleRecipe);

    await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        ...sampleRecipe,
        title: 'Beef Tacos',
        cuisine: 'Mexican',
        diet: 'None',
        cookTime: 15,
      });

    // Filter by Italian
    const italianRes = await request(app).get('/api/recipes?cuisine=Italian');
    expect(italianRes.status).toBe(200);
    expect(italianRes.body.recipes.length).toBe(1);
    expect(italianRes.body.recipes[0].cuisine).toBe('Italian');

    // Filter by max cook time 20 min (should only return tacos)
    const quickRes = await request(app).get('/api/recipes?maxTime=20');
    expect(quickRes.status).toBe(200);
    expect(quickRes.body.recipes.length).toBe(1);
    expect(quickRes.body.recipes[0].title).toBe('Beef Tacos');
  });

  it('prevents non-owners from editing or deleting a recipe', async () => {
    const createRes = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send(sampleRecipe);

    const recipeId = createRes.body.recipe._id;

    // Chef Two attempts to edit Chef One's recipe
    const editRes = await request(app)
      .put(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .send({ title: 'Hacked Title' });

    expect(editRes.status).toBe(403);

    // Chef Two attempts to delete Chef One's recipe
    const deleteRes = await request(app)
      .delete(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${otherUserToken}`);

    expect(deleteRes.status).toBe(403);
  });

  it('supports liking and unliking a recipe', async () => {
    const createRes = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${userToken}`)
      .send(sampleRecipe);

    const recipeId = createRes.body.recipe._id;

    // Like
    const likeRes = await request(app)
      .post(`/api/recipes/${recipeId}/like`)
      .set('Authorization', `Bearer ${otherUserToken}`);

    expect(likeRes.status).toBe(200);
    expect(likeRes.body.likesCount).toBe(1);

    // Unlike
    const unlikeRes = await request(app)
      .delete(`/api/recipes/${recipeId}/like`)
      .set('Authorization', `Bearer ${otherUserToken}`);

    expect(unlikeRes.status).toBe(200);
    expect(unlikeRes.body.likesCount).toBe(0);
  });
});
