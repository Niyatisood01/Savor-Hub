import mongoose from 'mongoose';
import { Collection } from '../models/Collection.js';
import { Recipe } from '../models/Recipe.js';

export async function getCollections(req, res, next) {
  try {
    const collections = await Collection.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'recipeIds',
        select: 'title coverUrl cuisine diet avgRating ratingCount cookTime difficulty',
      })
      .lean();

    res.status(200).json({
      success: true,
      collections,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCollectionById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid collection ID format.',
      });
    }

    const collection = await Collection.findById(id).populate({
      path: 'recipeIds',
      populate: {
        path: 'authorId',
        select: 'name avatarUrl',
      },
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found.',
      });
    }

    // Check ownership if private
    if (collection.isPrivate && (!req.user || !collection.userId.equals(req.user._id))) {
      return res.status(403).json({
        success: false,
        message: 'This collection is private.',
      });
    }

    res.status(200).json({
      success: true,
      collection,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCollection(req, res, next) {
  try {
    const { name, description = '', isPrivate = false } = req.body;

    const existing = await Collection.findOne({ userId: req.user._id, name });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have a collection with this name.',
      });
    }

    const collection = await Collection.create({
      userId: req.user._id,
      name,
      description,
      isPrivate,
      recipeIds: [],
    });

    res.status(201).json({
      success: true,
      message: 'Collection created successfully.',
      collection,
    });
  } catch (error) {
    next(error);
  }
}

export async function addRecipeToCollection(req, res, next) {
  try {
    const { id } = req.params;
    const { recipeId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(recipeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipe ID format.',
      });
    }

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found.',
      });
    }

    const collection = await Collection.findOne({ _id: id, userId: req.user._id });
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found or unauthorized.',
      });
    }

    // Check if recipe is already in this collection
    if (collection.recipeIds.some((rId) => rId.toString() === recipeId)) {
      return res.status(400).json({
        success: false,
        message: 'Recipe is already in this collection.',
      });
    }

    collection.recipeIds.push(recipeId);
    await collection.save();

    res.status(200).json({
      success: true,
      message: 'Recipe added to collection.',
      collection,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeRecipeFromCollection(req, res, next) {
  try {
    const { id, recipeId } = req.params;

    const collection = await Collection.findOne({ _id: id, userId: req.user._id });
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found or unauthorized.',
      });
    }

    collection.recipeIds = collection.recipeIds.filter(
      (rId) => rId.toString() !== recipeId
    );
    await collection.save();

    res.status(200).json({
      success: true,
      message: 'Recipe removed from collection.',
      collection,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCollection(req, res, next) {
  try {
    const { id } = req.params;

    const collection = await Collection.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Collection deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
