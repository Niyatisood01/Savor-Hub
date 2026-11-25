import mongoose from 'mongoose';
import { Follow } from '../models/Follow.js';
import { Recipe } from '../models/Recipe.js';

/**
 * Retrieves the personalized recipe feed for a user using cursor-based pagination.
 *
 * Scalability Architecture Note:
 * For smaller communities, "fan-out-on-read" (querying followed users' recipes on demand)
 * is optimal, memory-light, and prevents stale cache.
 * For mega-scale deployments (millions of users), an asynchronous "fan-out-on-write"
 * background queue (e.g. BullMQ / Redis or Kafka) pre-populates a user's feed inbox
 * for creators with < 10k followers, paired with dynamic pull for celebrity creators (hybrid fan-out).
 */
export async function getPersonalizedFeed({ userId, cursor, limit = 10 }) {
  const followRecords = await Follow.find({ followerId: userId }).select('followingId').lean();
  const followingIds = followRecords.map((f) => f.followingId);

  if (followingIds.length === 0) {
    return {
      recipes: [],
      nextCursor: null,
      hasMore: false,
      isFollowingAnyone: false,
    };
  }

  const query = {
    authorId: { $in: followingIds },
  };

  if (cursor && mongoose.Types.ObjectId.isValid(cursor)) {
    query._id = { $lt: new mongoose.Types.ObjectId(cursor) };
  }

  const recipes = await Recipe.find(query)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .populate('authorId', 'name avatarUrl bio followersCount')
    .lean();

  const hasMore = recipes.length > limit;
  const items = hasMore ? recipes.slice(0, limit) : recipes;
  const nextCursor = items.length > 0 ? items[items.length - 1]._id.toString() : null;

  return {
    recipes: items,
    nextCursor: hasMore ? nextCursor : null,
    hasMore,
    isFollowingAnyone: true,
  };
}
