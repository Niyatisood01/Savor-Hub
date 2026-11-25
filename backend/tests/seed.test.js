import { describe, it, expect } from 'vitest';
import './setup.js';
import { runSeed } from '../src/scripts/seed.js';
import { Recipe } from '../src/models/Recipe.js';
import { User } from '../src/models/User.js';
import { Review } from '../src/models/Review.js';
import mongoose from 'mongoose';

describe('Seed Script Verification', () => {
  it('seeds 12+ recipes and demo users cleanly', async () => {
    const currentUri = mongoose.connection.getClient().s.url;
    await runSeed(currentUri);

    const userCount = await User.countDocuments();
    const recipeCount = await Recipe.countDocuments();
    const reviewCount = await Review.countDocuments();

    expect(userCount).toBeGreaterThanOrEqual(3);
    expect(recipeCount).toBeGreaterThanOrEqual(12);
    expect(reviewCount).toBeGreaterThanOrEqual(5);

    // Verify Margherita pizza exists
    const margherita = await Recipe.findOne({ title: /Margherita/i });
    expect(margherita).not.toBeNull();
    expect(margherita.cuisine).toBe('Italian');
    expect(margherita.ingredients.length).toBeGreaterThan(4);
    expect(margherita.steps.length).toBeGreaterThan(3);
  });
});
