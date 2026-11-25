import { getPersonalizedFeed } from '../services/feedService.js';

export async function getFeed(req, res, next) {
  try {
    const { cursor, limit = 10 } = req.query;

    const feedData = await getPersonalizedFeed({
      userId: req.user._id,
      cursor,
      limit: parseInt(limit, 10) || 10,
    });

    res.status(200).json({
      success: true,
      ...feedData,
    });
  } catch (error) {
    next(error);
  }
}
