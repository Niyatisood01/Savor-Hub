import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import './setup.js';
import app from '../src/app.js';
import { User } from '../src/models/User.js';

describe('Collections and Social Features API', () => {
  let user1Token;
  let user1Id;
  let user2Token;
  let user2Id;
  let recipeId;

  beforeEach(async () => {
    const u1 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Chef A', email: 'chefa@example.com', password: 'Password123!' });
    user1Token = u1.body.token;
    user1Id = u1.body.user._id;

    const u2 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Chef B', email: 'chefb@example.com', password: 'Password123!' });
    user2Token = u2.body.token;
    user2Id = u2.body.user._id;

    const r = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        title: 'Chef B Signature Pasta',
        description: 'Delightful pasta.',
        coverUrl: 'https://example.com/pasta.jpg',
        cuisine: 'Italian',
        cookTime: 20,
        servings: 2,
        ingredients: [{ name: 'Pasta', qty: 200, unit: 'g' }],
        steps: [{ order: 1, text: 'Boil pasta.' }],
      });
    recipeId = r.body.recipe._id;
  });

  it('allows following and unfollowing a user and updates counts', async () => {
    // User 1 follows User 2
    const followRes = await request(app)
      .post(`/api/users/${user2Id}/follow`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(followRes.status).toBe(200);
    expect(followRes.body.isFollowing).toBe(true);

    const user2Doc = await User.findById(user2Id);
    expect(user2Doc.followersCount).toBe(1);

    const user1Doc = await User.findById(user1Id);
    expect(user1Doc.followingCount).toBe(1);

    // Unfollow
    const unfollowRes = await request(app)
      .delete(`/api/users/${user2Id}/follow`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(unfollowRes.status).toBe(200);
    expect(unfollowRes.body.isFollowing).toBe(false);

    const user2After = await User.findById(user2Id);
    expect(user2After.followersCount).toBe(0);
  });

  it('prevents self-following', async () => {
    const res = await request(app)
      .post(`/api/users/${user1Id}/follow`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res.status).toBe(400);
  });

  it('populates personalized feed with followed users recipes', async () => {
    // User 1 follows User 2
    await request(app)
      .post(`/api/users/${user2Id}/follow`)
      .set('Authorization', `Bearer ${user1Token}`);

    const feedRes = await request(app)
      .get('/api/feed')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(feedRes.status).toBe(200);
    expect(feedRes.body.recipes.length).toBe(1);
    expect(feedRes.body.recipes[0].title).toBe('Chef B Signature Pasta');
  });

  it('creates collections and prevents duplicate recipes in the same collection', async () => {
    const colRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ name: 'My Pastas', description: 'Best pasta recipes' });

    expect(colRes.status).toBe(201);
    const collectionId = colRes.body.collection._id;

    // Add recipe to collection
    const addRes = await request(app)
      .post(`/api/collections/${collectionId}/recipes`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ recipeId });

    expect(addRes.status).toBe(200);
    expect(addRes.body.collection.recipeIds.length).toBe(1);

    // Attempt to add duplicate recipe to same collection
    const duplicateRes = await request(app)
      .post(`/api/collections/${collectionId}/recipes`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ recipeId });

    expect(duplicateRes.status).toBe(400);
  });
});
