import { Router } from 'express';
import {
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
} from '../controllers/userController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { updateProfileValidator } from '../validators/authValidator.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

router.put('/me', authenticate, updateProfileValidator, validate, updateProfile);
router.get('/:id', optionalAuth, getUserProfile);
router.post('/:id/follow', authenticate, followUser);
router.delete('/:id/follow', authenticate, unfollowUser);

export default router;
