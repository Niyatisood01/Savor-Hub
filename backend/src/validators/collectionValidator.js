import { body } from 'express-validator';

export const collectionValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Collection name is required')
    .isLength({ min: 1, max: 80 })
    .withMessage('Name must be between 1 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
];
