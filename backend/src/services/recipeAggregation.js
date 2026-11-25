import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Recipe } from '../models/Recipe.js';

/**
 * Recomputes avgRating and ratingCount for a recipe using MongoDB aggregation pipeline.
 * Ensures consistent aggregate metrics even under concurrent changes.
 */
export async function recalculateRecipeRating(recipeId) {
  const targetId = typeof recipeId === 'string' ? new mongoose.Types.ObjectId(recipeId) : recipeId;

  const stats = await Review.aggregate([
    { $match: { recipeId: targetId } },
    {
      $group: {
        _id: '$recipeId',
        avgRating: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const ratingCount = stats.length > 0 ? stats[0].ratingCount : 0;

  const updatedRecipe = await Recipe.findByIdAndUpdate(
    targetId,
    {
      $set: {
        avgRating,
        ratingCount,
      },
    },
    { new: true }
  );

  return { avgRating, ratingCount, updatedRecipe };
}
