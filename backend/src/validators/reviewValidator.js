import { body } from 'express-validator';

export const reviewValidator = [
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ max: 1000 })
    .withMessage('Review comment cannot exceed 1000 characters'),
  body('photos')
    .optional()
    .isArray()
    .withMessage('Photos must be an array of photo objects'),
];
