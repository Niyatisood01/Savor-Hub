import mongoose from 'mongoose';
import { Recipe } from '../models/Recipe.js';
import { generateScaledShoppingList } from '../services/shoppingListService.js';

export async function generateShoppingList(req, res, next) {
  try {
    const { selections } = req.body;

    if (!Array.isArray(selections) || selections.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one recipe selection to generate a shopping list.',
      });
    }

    const recipeIds = selections
      .map((s) => s.recipeId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const recipes = await Recipe.find({ _id: { $in: recipeIds } }).lean();
    const recipeMap = new Map(recipes.map((r) => [r._id.toString(), r]));

    const recipeSelections = [];
    for (const item of selections) {
      const rec = recipeMap.get(item.recipeId?.toString());
      if (rec) {
        recipeSelections.push({
          recipe: rec,
          desiredServings: Number(item.desiredServings) || rec.servings,
        });
      }
    }

    if (recipeSelections.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'None of the specified recipes were found.',
      });
    }

    const shoppingList = generateScaledShoppingList(recipeSelections);

    res.status(200).json({
      success: true,
      data: shoppingList,
    });
  } catch (error) {
    next(error);
  }
}
