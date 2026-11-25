import { Router } from 'express';
import {
  getCollections,
  getCollectionById,
  createCollection,
  addRecipeToCollection,
  removeRecipeFromCollection,
  deleteCollection,
} from '../controllers/collectionController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { collectionValidator } from '../validators/collectionValidator.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', authenticate, getCollections);
router.post('/', authenticate, collectionValidator, validate, createCollection);
router.get('/:id', optionalAuth, getCollectionById);
router.delete('/:id', authenticate, deleteCollection);
router.post('/:id/recipes', authenticate, addRecipeToCollection);
router.delete('/:id/recipes/:recipeId', authenticate, removeRecipeFromCollection);

export default router;
