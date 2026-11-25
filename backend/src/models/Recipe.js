import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ingredient name is required'],
      trim: true,
    },
    qty: {
      type: Number,
      required: [true, 'Ingredient quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unit: {
      type: String,
      default: '',
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: true }
);

const stepSchema = new mongoose.Schema(
  {
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    text: {
      type: String,
      required: [true, 'Step instructions are required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    imagePublicId: {
      type: String,
      default: '',
    },
  },
  { _id: true }
);

const recipeSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipe author is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Recipe title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    coverUrl: {
      type: String,
      required: [true, 'Cover image is required'],
    },
    coverPublicId: {
      type: String,
      default: '',
    },
    cuisine: {
      type: String,
      required: [true, 'Cuisine is required'],
      trim: true,
      index: true,
    },
    diet: {
      type: String,
      default: 'None',
      trim: true,
      index: true,
    },
    cookTime: {
      type: Number,
      required: [true, 'Cook time is required'],
      min: [1, 'Cook time must be at least 1 minute'],
      index: true,
    },
    servings: {
      type: Number,
      required: [true, 'Number of servings is required'],
      min: [1, 'Servings must be at least 1'],
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
      index: true,
    },
    ingredients: {
      type: [ingredientSchema],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'A recipe must have at least one ingredient',
      },
    },
    steps: {
      type: [stepSchema],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'A recipe must have at least one cooking step',
      },
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Weighted text search index
recipeSchema.index(
  {
    title: 'text',
    tags: 'text',
    'ingredients.name': 'text',
    description: 'text',
  },
  {
    weights: {
      title: 10,
      tags: 5,
      'ingredients.name': 3,
      description: 1,
    },
    name: 'RecipeTextIndex',
  }
);

// Additional composite indexes for fast filtering and pagination
recipeSchema.index({ cuisine: 1, createdAt: -1 });
recipeSchema.index({ diet: 1, createdAt: -1 });
recipeSchema.index({ difficulty: 1, createdAt: -1 });
recipeSchema.index({ avgRating: -1, createdAt: -1 });
recipeSchema.index({ likesCount: -1, createdAt: -1 });

export const Recipe = mongoose.model('Recipe', recipeSchema);
