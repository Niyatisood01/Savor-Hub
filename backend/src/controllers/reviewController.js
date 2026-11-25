import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { HelpfulVote } from '../models/HelpfulVote.js';
import { Recipe } from '../models/Recipe.js';
import { recalculateRecipeRating } from '../services/recipeAggregation.js';

export async function getRecipeReviews(req, res, next) {
  try {
    const { id: recipeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(recipeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipe ID format.',
      });
    }

    const reviews = await Review.find({ recipeId })
      .sort({ createdAt: -1 })
      .populate('userId', 'name avatarUrl bio')
      .lean();

    // Rating distribution breakdown (1-5 stars)
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => {
      if (distribution[r.rating] !== undefined) {
        distribution[r.rating] += 1;
      }
    });

    // Check if the current user has voted helpful or already reviewed
    let userVotedReviewIds = new Set();
    let userReview = null;

    if (req.user) {
      const votes = await HelpfulVote.find({
        userId: req.user._id,
        reviewId: { $in: reviews.map((r) => r._id) },
      }).lean();
      userVotedReviewIds = new Set(votes.map((v) => v.reviewId.toString()));

      userReview = reviews.find((r) => r.userId._id.toString() === req.user._id.toString()) || null;
    }

    const formattedReviews = reviews.map((r) => ({
      ...r,
      isHelpfulVoted: userVotedReviewIds.has(r._id.toString()),
      isAuthor: req.user ? r.userId._id.toString() === req.user._id.toString() : false,
    }));

    res.status(200).json({
      success: true,
      reviews: formattedReviews,
      totalReviews: reviews.length,
      distribution,
      userReview,
    });
  } catch (error) {
    next(error);
  }
}

export async function createOrUpdateRecipeReview(req, res, next) {
  try {
    const { id: recipeId } = req.params;
    const { rating, comment, photos = [] } = req.body;

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    // Upsert review: if user already has a review, update it; otherwise create it
    const updatedReview = await Review.findOneAndUpdate(
      { recipeId, userId: req.user._id },
      {
        $set: {
          rating: Number(rating),
          comment,
          photos,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    );

    // Recalculate average rating & rating count accurately
    const { avgRating, ratingCount } = await recalculateRecipeRating(recipeId);

    const populatedReview = await Review.findById(updatedReview._id)
      .populate('userId', 'name avatarUrl bio')
      .lean();

    res.status(200).json({
      success: true,
      message: 'Review saved successfully.',
      review: {
        ...populatedReview,
        isAuthor: true,
        isHelpfulVoted: false,
      },
      avgRating,
      ratingCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReview(req, res, next) {
  try {
    const { id } = req.params;
    const { rating, comment, photos } = req.body;

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    if (!review.userId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this review.',
      });
    }

    if (rating !== undefined) review.rating = Number(rating);
    if (comment !== undefined) review.comment = comment;
    if (photos !== undefined) review.photos = photos;

    await review.save();

    const { avgRating, ratingCount } = await recalculateRecipeRating(review.recipeId);
    const populated = await Review.findById(review._id).populate('userId', 'name avatarUrl bio');

    res.status(200).json({
      success: true,
      message: 'Review updated successfully.',
      review: populated,
      avgRating,
      ratingCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    if (!review.userId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this review.',
      });
    }

    const recipeId = review.recipeId;

    await Promise.all([
      Review.findByIdAndDelete(id),
      HelpfulVote.deleteMany({ reviewId: id }),
    ]);

    const { avgRating, ratingCount } = await recalculateRecipeRating(recipeId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.',
      avgRating,
      ratingCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function voteHelpful(req, res, next) {
  try {
    const { id: reviewId } = req.params;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    const existingVote = await HelpfulVote.findOne({
      reviewId,
      userId: req.user._id,
    });

    if (existingVote) {
      // Toggle off helpful vote
      await HelpfulVote.findByIdAndDelete(existingVote._id);
      const updatedReview = await Review.findByIdAndUpdate(
        reviewId,
        { $inc: { helpfulCount: -1 } },
        { new: true }
      );

      return res.status(200).json({
        success: true,
        message: 'Helpful vote removed.',
        helpfulCount: Math.max(0, updatedReview.helpfulCount),
        isHelpfulVoted: false,
      });
    }

    await HelpfulVote.create({
      reviewId,
      userId: req.user._id,
    });

    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      { $inc: { helpfulCount: 1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Marked as helpful.',
      helpfulCount: updatedReview.helpfulCount,
      isHelpfulVoted: true,
    });
  } catch (error) {
    next(error);
  }
}
