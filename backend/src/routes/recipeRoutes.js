import { Router } from 'express';
import {
  getRecipes,
  getRecipeByIdOrSlug,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  likeRecipe,
  unlikeRecipe,
} from '../controllers/recipeController.js';
import {
  getRecipeReviews,
  createOrUpdateRecipeReview,
} from '../controllers/reviewController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { createRecipeValidator, updateRecipeValidator } from '../validators/recipeValidator.js';
import { reviewValidator } from '../validators/reviewValidator.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

// Recipe discovery and single recipe
router.get('/', optionalAuth, getRecipes);
router.get('/:id', optionalAuth, getRecipeByIdOrSlug);

// Recipe CRUD
router.post('/', authenticate, createRecipeValidator, validate, createRecipe);
router.put('/:id', authenticate, updateRecipeValidator, validate, updateRecipe);
router.delete('/:id', authenticate, deleteRecipe);

// Recipe Likes
router.post('/:id/like', authenticate, likeRecipe);
router.delete('/:id/like', authenticate, unlikeRecipe);

// Recipe Reviews
router.get('/:id/reviews', optionalAuth, getRecipeReviews);
router.post('/:id/reviews', authenticate, reviewValidator, validate, createOrUpdateRecipeReview);

export default router;
