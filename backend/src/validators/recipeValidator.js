import { body } from 'express-validator';

export const createRecipeValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Recipe title is required')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Recipe description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('coverUrl')
    .trim()
    .notEmpty()
    .withMessage('Cover image URL is required'),
  body('cuisine')
    .trim()
    .notEmpty()
    .withMessage('Cuisine category is required'),
  body('diet')
    .optional()
    .trim(),
  body('cookTime')
    .notEmpty()
    .withMessage('Cook time is required')
    .isInt({ min: 1 })
    .withMessage('Cook time must be at least 1 minute'),
  body('servings')
    .notEmpty()
    .withMessage('Number of servings is required')
    .isInt({ min: 1 })
    .withMessage('Servings must be at least 1'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage("Difficulty must be 'easy', 'medium', or 'hard'"),
  body('ingredients')
    .isArray({ min: 1 })
    .withMessage('At least one ingredient is required'),
  body('ingredients.*.name')
    .trim()
    .notEmpty()
    .withMessage('Each ingredient must have a name'),
  body('ingredients.*.qty')
    .isNumeric()
    .withMessage('Each ingredient quantity must be a valid number'),
  body('steps')
    .isArray({ min: 1 })
    .withMessage('At least one cooking step is required'),
  body('steps.*.text')
    .trim()
    .notEmpty()
    .withMessage('Each step must contain instruction text'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array of strings'),
];

export const updateRecipeValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 1000 }),
  body('coverUrl').optional().trim().notEmpty(),
  body('cuisine').optional().trim().notEmpty(),
  body('cookTime').optional().isInt({ min: 1 }),
  body('servings').optional().isInt({ min: 1 }),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  body('ingredients').optional().isArray({ min: 1 }),
  body('steps').optional().isArray({ min: 1 }),
];
