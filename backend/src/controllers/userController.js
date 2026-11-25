import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Recipe } from '../models/Recipe.js';
import { Follow } from '../models/Follow.js';

export async function getUserProfile(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    const user = await User.findById(id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    // Get user's published recipes
    const recipes = await Recipe.find({ authorId: id }).sort({ createdAt: -1 }).lean();

    // Check if current user is following this user
    let isFollowing = false;
    let isSelf = false;

    if (req.user) {
      isSelf = req.user._id.toString() === id;
      if (!isSelf) {
        const followDoc = await Follow.findOne({
          followerId: req.user._id,
          followingId: id,
        }).lean();
        isFollowing = Boolean(followDoc);
      }
    }

    res.status(200).json({
      success: true,
      user: {
        ...user.toObject(),
        isFollowing,
        isSelf,
        recipesCount: recipes.length,
      },
      recipes,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, bio, avatarUrl } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        followersCount: user.followersCount,
        followingCount: user.followingCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function followUser(req, res, next) {
  try {
    const { id: targetUserId } = req.params;

    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself.',
      });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const existingFollow = await Follow.findOne({
      followerId: req.user._id,
      followingId: targetUserId,
    });

    if (existingFollow) {
      return res.status(400).json({
        success: false,
        message: 'You are already following this user.',
      });
    }

    await Follow.create({
      followerId: req.user._id,
      followingId: targetUserId,
    });

    // Update denormalized counts
    await Promise.all([
      User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: 1 } }),
      User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } }),
    ]);

    const updatedTarget = await User.findById(targetUserId);

    res.status(200).json({
      success: true,
      message: `Now following ${targetUser.name}`,
      isFollowing: true,
      followersCount: updatedTarget.followersCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function unfollowUser(req, res, next) {
  try {
    const { id: targetUserId } = req.params;

    const deleted = await Follow.findOneAndDelete({
      followerId: req.user._id,
      followingId: targetUserId,
    });

    if (!deleted) {
      return res.status(400).json({
        success: false,
        message: 'You are not following this user.',
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: -1 } }),
      User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } }),
    ]);

    const updatedTarget = await User.findById(targetUserId);

    res.status(200).json({
      success: true,
      message: `Unfollowed user.`,
      isFollowing: false,
      followersCount: Math.max(0, updatedTarget ? updatedTarget.followersCount : 0),
    });
  } catch (error) {
    next(error);
  }
}
