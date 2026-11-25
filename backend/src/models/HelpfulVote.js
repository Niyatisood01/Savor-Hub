import mongoose from 'mongoose';

const helpfulVoteSchema = new mongoose.Schema(
  {
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// One helpful vote per user per review
helpfulVoteSchema.index({ reviewId: 1, userId: 1 }, { unique: true });

export const HelpfulVote = mongoose.model('HelpfulVote', helpfulVoteSchema);
