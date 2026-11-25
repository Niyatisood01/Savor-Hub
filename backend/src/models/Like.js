import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    recipeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recipe',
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

// One like per user per recipe
likeSchema.index({ recipeId: 1, userId: 1 }, { unique: true });

export const Like = mongoose.model('Like', likeSchema);
