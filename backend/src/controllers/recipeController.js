import mongoose from 'mongoose';
import slugify from 'slugify';
import { Recipe } from '../models/Recipe.js';
import { Like } from '../models/Like.js';
import { Follow } from '../models/Follow.js';
import { Collection } from '../models/Collection.js';
import { Review } from '../models/Review.js';

function generateUniqueSlug(title) {
  const base = slugify(title, { lower: true, strict: true, trim: true }) || 'recipe';
  const suffix = Math.random().toString(36).substring(2, 7);
  return `${base}-${suffix}`;
}

export async function getRecipes(req, res, next) {
  try {
    const {
      cuisine,
      diet,
      maxTime,
      difficulty,
      search,
      sortBy = 'newest',
      cursor,
      limit = 9,
    } = req.query;

    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 9, 1), 50);
    const filter = {};

    // Filter by cuisine
    if (cuisine && cuisine !== 'All') {
      filter.cuisine = { $regex: new RegExp(`^${cuisine}$`, 'i') };
    }

    // Filter by diet
    if (diet && diet !== 'All') {
      filter.diet = { $regex: new RegExp(`^${diet}$`, 'i') };
    }

    // Filter by max cook time
    if (maxTime && Number(maxTime) > 0) {
      filter.cookTime = { $lte: Number(maxTime) };
    }

    // Filter by difficulty
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty.toLowerCase();
    }

    // Text search query
    let isSearch = false;
    let projection = null;
    let sortObj = { _id: -1 };

    if (search && search.trim()) {
      isSearch = true;
      filter.$text = { $search: search.trim() };
      projection = { score: { $meta: 'textScore' } };
      sortObj = { score: { $meta: 'textScore' }, _id: -1 };
    } else {
      if (sortBy === 'rating') {
        sortObj = { avgRating: -1, _id: -1 };
      } else if (sortBy === 'popular') {
        sortObj = { likesCount: -1, _id: -1 };
      } else {
        sortObj = { _id: -1 };
      }
    }

    // Cursor-based pagination for _id
    if (cursor && mongoose.Types.ObjectId.isValid(cursor) && sortBy === 'newest' && !isSearch) {
      filter._id = { $lt: new mongoose.Types.ObjectId(cursor) };
    }

    let query = Recipe.find(filter, projection);
    query = query.sort(sortObj).limit(pageSize + 1).populate('authorId', 'name avatarUrl bio');

    const items = await query.lean();

    const hasMore = items.length > pageSize;
    const recipes = hasMore ? items.slice(0, pageSize) : items;
    const nextCursor =
      hasMore && recipes.length > 0 ? recipes[recipes.length - 1]._id.toString() : null;

    // Optional total count for display
    const totalCount = await Recipe.countDocuments(filter);

    res.status(200).json({
      success: true,
      recipes,
      nextCursor,
      hasMore,
      totalCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecipeByIdOrSlug(req, res, next) {
  try {
    const { id } = req.params;
    let recipe;

    if (mongoose.Types.ObjectId.isValid(id)) {
      recipe = await Recipe.findById(id).populate('authorId', 'name avatarUrl bio followersCount');
    }

    if (!recipe) {
      recipe = await Recipe.findOne({ slug: id }).populate('authorId', 'name avatarUrl bio followersCount');
    }

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    // Check user interaction states if authenticated
    let isLiked = false;
    let isSaved = false;
    let isFollowingAuthor = false;

    if (req.user) {
      const [likeDoc, collectionDoc, followDoc] = await Promise.all([
        Like.findOne({ recipeId: recipe._id, userId: req.user._id }).lean(),
        Collection.findOne({ userId: req.user._id, recipeIds: recipe._id }).lean(),
        Follow.findOne({ followerId: req.user._id, followingId: recipe.authorId._id }).lean(),
      ]);

      isLiked = Boolean(likeDoc);
      isSaved = Boolean(collectionDoc);
      isFollowingAuthor = Boolean(followDoc);
    }

    res.status(200).json({
      success: true,
      recipe: {
        ...recipe.toObject(),
        isLiked,
        isSaved,
        isFollowingAuthor,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createRecipe(req, res, next) {
  try {
    const {
      title,
      description,
      coverUrl,
      coverPublicId = '',
      cuisine,
      diet = 'None',
      cookTime,
      servings,
      difficulty = 'medium',
      ingredients,
      steps,
      tags = [],
    } = req.body;

    const slug = generateUniqueSlug(title);

    // Format steps with orders
    const formattedSteps = steps.map((s, idx) => ({
      order: s.order || idx + 1,
      text: s.text,
      imageUrl: s.imageUrl || '',
      imagePublicId: s.imagePublicId || '',
    }));

    const recipe = await Recipe.create({
      authorId: req.user._id,
      title,
      slug,
      description,
      coverUrl,
      coverPublicId,
      cuisine,
      diet,
      cookTime,
      servings,
      difficulty,
      ingredients,
      steps: formattedSteps,
      tags,
    });

    const populated = await Recipe.findById(recipe._id).populate('authorId', 'name avatarUrl bio');

    res.status(201).json({
      success: true,
      message: 'Recipe published successfully!',
      recipe: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRecipe(req, res, next) {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findById(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    if (!recipe.authorId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this recipe.',
      });
    }

    const {
      title,
      description,
      coverUrl,
      coverPublicId,
      cuisine,
      diet,
      cookTime,
      servings,
      difficulty,
      ingredients,
      steps,
      tags,
    } = req.body;

    if (title && title !== recipe.title) {
      recipe.title = title;
      recipe.slug = generateUniqueSlug(title);
    }

    if (description !== undefined) recipe.description = description;
    if (coverUrl !== undefined) recipe.coverUrl = coverUrl;
    if (coverPublicId !== undefined) recipe.coverPublicId = coverPublicId;
    if (cuisine !== undefined) recipe.cuisine = cuisine;
    if (diet !== undefined) recipe.diet = diet;
    if (cookTime !== undefined) recipe.cookTime = cookTime;
    if (servings !== undefined) recipe.servings = servings;
    if (difficulty !== undefined) recipe.difficulty = difficulty;
    if (ingredients !== undefined) recipe.ingredients = ingredients;
    if (tags !== undefined) recipe.tags = tags;

    if (steps !== undefined) {
      recipe.steps = steps.map((s, idx) => ({
        order: s.order || idx + 1,
        text: s.text,
        imageUrl: s.imageUrl || '',
        imagePublicId: s.imagePublicId || '',
      }));
    }

    await recipe.save();
    const updated = await Recipe.findById(recipe._id).populate('authorId', 'name avatarUrl bio');

    res.status(200).json({
      success: true,
      message: 'Recipe updated successfully.',
      recipe: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteRecipe(req, res, next) {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findById(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    if (!recipe.authorId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this recipe.',
      });
    }

    await Promise.all([
      Recipe.findByIdAndDelete(id),
      Review.deleteMany({ recipeId: id }),
      Like.deleteMany({ recipeId: id }),
      Collection.updateMany({ recipeIds: id }, { $pull: { recipeIds: id } }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Recipe deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

export async function likeRecipe(req, res, next) {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findById(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    const existingLike = await Like.findOne({ recipeId: id, userId: req.user._id });
    if (existingLike) {
      return res.status(400).json({
        success: false,
        message: 'You have already liked this recipe.',
      });
    }

    await Like.create({ recipeId: id, userId: req.user._id });
    const updated = await Recipe.findByIdAndUpdate(
      id,
      { $inc: { likesCount: 1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Recipe liked.',
      likesCount: updated.likesCount,
      isLiked: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function unlikeRecipe(req, res, next) {
  try {
    const { id } = req.params;

    const deleted = await Like.findOneAndDelete({ recipeId: id, userId: req.user._id });
    if (!deleted) {
      return res.status(400).json({
        success: false,
        message: 'You have not liked this recipe.',
      });
    }

    const updated = await Recipe.findByIdAndUpdate(
      id,
      { $inc: { likesCount: -1 } },
      { new: true }
    );

    // Ensure count does not drop below 0
    if (updated && updated.likesCount < 0) {
      updated.likesCount = 0;
      await updated.save();
    }

    res.status(200).json({
      success: true,
      message: 'Recipe unliked.',
      likesCount: updated ? updated.likesCount : 0,
      isLiked: false,
    });
  } catch (error) {
    next(error);
  }
}
