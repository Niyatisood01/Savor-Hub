import { Router } from 'express';
import {
  updateReview,
  deleteReview,
  voteHelpful,
} from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { reviewValidator } from '../validators/reviewValidator.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

router.put('/:id', authenticate, reviewValidator, validate, updateReview);
router.delete('/:id', authenticate, deleteReview);
router.post('/:id/helpful', authenticate, voteHelpful);

export default router;
