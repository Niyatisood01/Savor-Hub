import mongoose from 'mongoose';
import slugify from 'slugify';
import { User } from '../models/User.js';
import { Recipe } from '../models/Recipe.js';
import { Review } from '../models/Review.js';
import { Collection } from '../models/Collection.js';
import { Follow } from '../models/Follow.js';
import { Like } from '../models/Like.js';
import { recalculateRecipeRating } from '../services/recipeAggregation.js';
import { config } from '../config/env.js';

const DEMO_PASSWORD = 'Password123!';

const seedUsers = [
  {
    name: 'Chef Alex Rivera',
    email: 'demo@recipehub.com',
    bio: 'Passionate culinary explorer, former sous-chef, and lover of bold, honest flavors.',
    avatarUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Julia Childress',
    email: 'julia@recipehub.com',
    bio: 'Artisan baker, sourdough enthusiast, and Mediterranean cuisine devotee.',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Marco Rossi',
    email: 'marco@recipehub.com',
    bio: 'Born in Bologna. Sharing 3 generations of handmade pasta secrets and Italian comfort food.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
];

const seedRecipesData = [
  {
    authorEmail: 'marco@recipehub.com',
    title: 'Authentic Neapolitan Margherita Pizza',
    description: 'Crispy blistered crust, sweet San Marzano tomato sauce, fresh creamy mozzarella, and fragrant fresh basil.',
    coverUrl: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Italian',
    diet: 'Vegetarian',
    cookTime: 45,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Tipo 00 Flour', qty: 500, unit: 'g', notes: 'or bread flour' },
      { name: 'Water', qty: 325, unit: 'ml', notes: 'lukewarm' },
      { name: 'Active Dry Yeast', qty: 3, unit: 'g', notes: '' },
      { name: 'Fine Sea Salt', qty: 10, unit: 'g', notes: '' },
      { name: 'San Marzano Canned Tomatoes', qty: 400, unit: 'g', notes: 'crushed by hand' },
      { name: 'Fresh Mozzarella', qty: 250, unit: 'g', notes: 'torn into pieces' },
      { name: 'Fresh Basil Leaves', qty: 12, unit: 'piece', notes: '' },
      { name: 'Extra Virgin Olive Oil', qty: 2, unit: 'tablespoon', notes: 'drizzle' },
    ],
    steps: [
      {
        order: 1,
        text: 'Dissolve yeast in lukewarm water. In a large bowl, mix flour and salt, then gradually fold in the water until a shaggy dough forms.',
        imageUrl: 'https://images.unsplash.com/photo-1512485694743-9c9538b4e6e0?auto=format&fit=crop&w=600&q=80',
      },
      {
        order: 2,
        text: 'Knead on a lightly floured surface for 10-12 minutes until smooth and elastic. Cover and ferment for 2 hours at room temperature.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Preheat oven to 500°F (260°C) with a pizza stone on the top rack. Stretch dough into a 12-inch round leaving a puffy outer rim.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Spread crushed tomatoes lightly, top with fresh mozzarella and basil leaves. Drizzle olive oil over top.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Bake for 7-9 minutes until crust edges are nicely blistered and cheese is bubbling with golden spots. Serve immediately.',
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
      },
    ],
    tags: ['Pizza', 'Italian', 'Vegetarian', 'Comfort Food', 'Baking'],
  },
  {
    authorEmail: 'demo@recipehub.com',
    title: 'Creamy Tuscan Garlic Butter Chicken',
    description: 'Golden pan-seared chicken breasts smothered in a rich garlic cream sauce packed with sun-dried tomatoes and baby spinach.',
    coverUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Italian',
    diet: 'Keto',
    cookTime: 30,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Chicken Breasts', qty: 2, unit: 'piece', notes: 'sliced horizontally in half' },
      { name: 'Heavy Cream', qty: 1, unit: 'cup', notes: '' },
      { name: 'Sun-Dried Tomatoes', qty: 0.5, unit: 'cup', notes: 'drained and sliced' },
      { name: 'Fresh Baby Spinach', qty: 3, unit: 'cup', notes: 'packed' },
      { name: 'Garlic', qty: 5, unit: 'clove', notes: 'minced' },
      { name: 'Grated Parmesan Cheese', qty: 0.5, unit: 'cup', notes: 'freshly grated' },
      { name: 'Olive Oil', qty: 2, unit: 'tablespoon', notes: '' },
      { name: 'Butter', qty: 1, unit: 'tablespoon', notes: '' },
    ],
    steps: [
      {
        order: 1,
        text: 'Season chicken cutlets generously with salt, black pepper, and Italian herbs.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Heat olive oil and butter in a large skillet over medium-high heat. Sear chicken 5 minutes per side until golden brown and cooked through (165°F). Set aside on a plate.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'In the same pan, sauté minced garlic and sun-dried tomatoes for 1 minute until aromatic.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Pour in heavy cream and chicken broth. Simmer for 3 minutes, then stir in grated parmesan and fresh baby spinach until wilted and sauce thickens.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Return chicken to the skillet, spoon creamy sauce over the top, and serve warm with pasta or crusty sourdough bread.',
        imageUrl: '',
      },
    ],
    tags: ['Chicken', 'Keto', 'Quick Dinner', 'Skillet', 'Creamy'],
  },
  {
    authorEmail: 'demo@recipehub.com',
    title: 'Street-Style Birria Beef Tacos',
    description: 'Melt-in-your-mouth slow-braised beef chuck tucked into crispy chili-dipped corn tortillas with melted Oaxaca cheese and cilantro.',
    coverUrl: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Mexican',
    diet: 'Gluten-Free',
    cookTime: 65,
    servings: 6,
    difficulty: 'hard',
    ingredients: [
      { name: 'Beef Chuck Roast', qty: 1.2, unit: 'kg', notes: 'cut into large chunks' },
      { name: 'Guajillo Chiles', qty: 5, unit: 'piece', notes: 'stemmed and seeded' },
      { name: 'Ancho Chiles', qty: 2, unit: 'piece', notes: 'stemmed and seeded' },
      { name: 'Corn Tortillas', qty: 12, unit: 'piece', notes: '' },
      { name: 'Oaxaca Cheese', qty: 300, unit: 'g', notes: 'shredded' },
      { name: 'Beef Broth', qty: 4, unit: 'cup', notes: '' },
      { name: 'Garlic', qty: 6, unit: 'clove', notes: '' },
      { name: 'White Onion', qty: 1, unit: 'piece', notes: 'finely diced' },
      { name: 'Fresh Cilantro', qty: 1, unit: 'cup', notes: 'chopped' },
    ],
    steps: [
      {
        order: 1,
        text: 'Toast dried chiles in a dry pan for 2 minutes. Rehydrate in hot beef broth, then blend with garlic, cider vinegar, oregano, and cumin until smooth.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Brown beef chunks in a Dutch oven on all sides. Pour the chile consommé marinade over the beef.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Cover and braise at 325°F (160°C) for 3 hours until beef falls apart with a fork. Shred beef and reserve the red consommé broth.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Dip corn tortillas into the warm fat on top of the consommé. Place on a hot skillet, add cheese and shredded beef, and fold in half.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Fry until crispy on both sides. Serve hot with a bowl of warm consommé for dipping, garnished with onions and lime.',
        imageUrl: '',
      },
    ],
    tags: ['Mexican', 'Tacos', 'Beef', 'Birria', 'Comfort Food'],
  },
  {
    authorEmail: 'julia@recipehub.com',
    title: 'Vibrant Thai Green Curry with Tofu',
    description: 'Fragrant homemade green curry paste simmered in rich coconut milk with crispy tofu cubes, bamboo shoots, and Thai holy basil.',
    coverUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Asian',
    diet: 'Vegan',
    cookTime: 25,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Extra Firm Tofu', qty: 400, unit: 'g', notes: 'pressed and cubed' },
      { name: 'Thai Green Curry Paste', qty: 3, unit: 'tablespoon', notes: '' },
      { name: 'Coconut Milk', qty: 400, unit: 'ml', notes: 'full fat' },
      { name: 'Bamboo Shoots', qty: 1, unit: 'cup', notes: 'sliced' },
      { name: 'Zucchini', qty: 1, unit: 'piece', notes: 'half moons' },
      { name: 'Thai Basil Leaves', qty: 1, unit: 'cup', notes: '' },
      { name: 'Soy Sauce', qty: 2, unit: 'tablespoon', notes: 'or tamari' },
      { name: 'Coconut Oil', qty: 1, unit: 'tablespoon', notes: '' },
    ],
    steps: [
      {
        order: 1,
        text: 'Pan-fry pressed tofu cubes in coconut oil until golden and crispy on all sides. Remove and set aside.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Fry green curry paste in the remaining oil over medium heat for 1 minute until wonderfully fragrant.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Stir in coconut milk, bringing to a gentle simmer. Add zucchini and bamboo shoots.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Simmer for 8 minutes until vegetables are tender-crisp. Return crispy tofu, season with soy sauce and lime juice.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Turn off the heat and stir in fresh Thai basil leaves. Serve steaming hot with jasmine rice.',
        imageUrl: '',
      },
    ],
    tags: ['Thai', 'Vegan', 'Curry', 'Quick Dinner', 'Gluten-Free'],
  },
  {
    authorEmail: 'julia@recipehub.com',
    title: 'Creamy Paneer Butter Masala',
    description: 'Soft cubes of golden paneer simmered in a velvet tomato, cashew, and aromatic spice gravy finished with kasuri methi.',
    coverUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Indian',
    diet: 'Vegetarian',
    cookTime: 35,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Paneer', qty: 350, unit: 'g', notes: 'cut into bite-sized cubes' },
      { name: 'Ripe Tomatoes', qty: 5, unit: 'piece', notes: 'chopped' },
      { name: 'Raw Cashews', qty: 15, unit: 'piece', notes: 'soaked in hot water' },
      { name: 'Butter', qty: 3, unit: 'tablespoon', notes: '' },
      { name: 'Heavy Cream', qty: 0.25, unit: 'cup', notes: '' },
      { name: 'Ginger Garlic Paste', qty: 1.5, unit: 'tablespoon', notes: '' },
      { name: 'Garam Masala', qty: 1, unit: 'teaspoon', notes: '' },
      { name: 'Kashmiri Red Chili Powder', qty: 1.5, unit: 'teaspoon', notes: 'for rich color' },
      { name: 'Kasuri Methi', qty: 1, unit: 'tablespoon', notes: 'crushed dried fenugreek' },
    ],
    steps: [
      {
        order: 1,
        text: 'Simmer tomatoes and soaked cashews in water for 12 minutes, then blend into a silk-smooth puree.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Melt butter in a heavy kadai or pan. Sauté ginger-garlic paste and chili powder for 30 seconds.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Add the tomato-cashew puree and cook on medium-low heat until butter begins separating along the edges.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Add warm water to adjust consistency, stir in garam masala and cream. Add paneer cubes gently.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Crush kasuri methi between your palms and scatter over the curry. Simmer 3 minutes and serve with warm garlic naan.',
        imageUrl: '',
      },
    ],
    tags: ['Indian', 'Vegetarian', 'Paneer', 'Curry', 'Comfort Food'],
  },
  {
    authorEmail: 'marco@recipehub.com',
    title: 'Crispy Japanese Chicken Katsu Curry',
    description: 'Ultra-crispy panko breaded chicken cutlets served over fragrant Japanese curry sauce filled with carrots and potatoes.',
    coverUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Asian',
    diet: 'None',
    cookTime: 40,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Chicken Thighs', qty: 4, unit: 'piece', notes: 'boneless and skinless' },
      { name: 'Panko Breadcrumbs', qty: 2, unit: 'cup', notes: '' },
      { name: 'Eggs', qty: 2, unit: 'piece', notes: 'beaten' },
      { name: 'Japanese Curry Roux', qty: 100, unit: 'g', notes: 'medium hot blocks' },
      { name: 'Carrots', qty: 2, unit: 'piece', notes: 'chunked' },
      { name: 'Potatoes', qty: 2, unit: 'piece', notes: 'peeled and cubed' },
      { name: 'Yellow Onion', qty: 1, unit: 'piece', notes: 'sliced' },
      { name: 'Vegetable Oil', qty: 2, unit: 'cup', notes: 'for shallow frying' },
    ],
    steps: [
      {
        order: 1,
        text: 'In a pot, sauté sliced onions, carrots, and potatoes until lightly browned. Add 3 cups water, bring to boil, and simmer 15 minutes.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Turn off the heat, break in curry roux blocks, and stir until completely dissolved. Simmer on low for 5 minutes until thickened.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Pound chicken thighs evenly. Dredge in flour, dip in beaten eggs, and coat thoroughly with crunchy panko breadcrumbs.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Fry in hot oil (350°F / 175°C) for 4-5 minutes per side until deep golden and cooked through. Drain on a wire rack.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Slice chicken katsu into strips. Plate with steamed Calrose rice and spoon hearty curry sauce over half the plate.',
        imageUrl: '',
      },
    ],
    tags: ['Japanese', 'Katsu', 'Curry', 'Crispy', 'Comfort Food'],
  },
  {
    authorEmail: 'julia@recipehub.com',
    title: 'Mediterranean Shakshuka with Feta & Herbs',
    description: 'Poached eggs nestled in a spiced tomato, red pepper, and cumin sauce, sprinkled with salty crumbled feta and fresh parsley.',
    coverUrl: 'https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Mediterranean',
    diet: 'Vegetarian',
    cookTime: 20,
    servings: 3,
    difficulty: 'easy',
    ingredients: [
      { name: 'Fresh Eggs', qty: 5, unit: 'piece', notes: '' },
      { name: 'Canned Crushed Tomatoes', qty: 800, unit: 'g', notes: '' },
      { name: 'Red Bell Pepper', qty: 1, unit: 'piece', notes: 'thinly sliced' },
      { name: 'Feta Cheese', qty: 100, unit: 'g', notes: 'crumbled' },
      { name: 'Garlic', qty: 3, unit: 'clove', notes: 'sliced' },
      { name: 'Ground Cumin', qty: 1, unit: 'teaspoon', notes: '' },
      { name: 'Smoked Paprika', qty: 1, unit: 'teaspoon', notes: '' },
      { name: 'Fresh Parsley', qty: 0.25, unit: 'cup', notes: 'chopped' },
    ],
    steps: [
      {
        order: 1,
        text: 'Heat olive oil in a cast-iron skillet. Sauté onions and red bell peppers for 6 minutes until soft and caramelized.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Add garlic, cumin, smoked paprika, and cayenne pepper. Cook for 1 minute until aromatic.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Pour in crushed tomatoes, season with salt and black pepper. Simmer on medium-low for 10 minutes until thick.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Create small wells in the sauce with a spoon and gently crack an egg into each well.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Cover and cook on low heat for 5-7 minutes until egg whites are set and yolks remain runny. Top with feta and parsley.',
        imageUrl: '',
      },
    ],
    tags: ['Breakfast', 'Brunch', 'Mediterranean', 'Vegetarian', 'One-Pan'],
  },
  {
    authorEmail: 'demo@recipehub.com',
    title: 'Smoked Gouda & Caramelized Onion Smash Burgers',
    description: 'Crispy lacy-edged beef patties seared on smoking cast iron with slow-cooked sweet onions, melted smoked gouda, and homemade burger sauce.',
    coverUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'American',
    diet: 'None',
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Ground Beef (80/20)', qty: 600, unit: 'g', notes: 'portioned into 8 loose balls' },
      { name: 'Brioche Buns', qty: 4, unit: 'piece', notes: 'buttered and toasted' },
      { name: 'Smoked Gouda Cheese', qty: 8, unit: 'piece', notes: 'slices' },
      { name: 'Yellow Onions', qty: 2, unit: 'piece', notes: 'thinly sliced and caramelized' },
      { name: 'Mayonnaise', qty: 0.25, unit: 'cup', notes: '' },
      { name: 'Dijon Mustard', qty: 1, unit: 'tablespoon', notes: '' },
      { name: 'Pickles', qty: 12, unit: 'piece', notes: 'dill chips' },
    ],
    steps: [
      {
        order: 1,
        text: 'Caramelize onions slowly in butter and a pinch of salt over medium-low heat for 20 minutes until golden brown and jammy.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Mix mayo, Dijon, a splash of pickle brine, and smoked paprika to create the signature house burger sauce.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Preheat a heavy cast-iron griddle to screaming hot. Place beef balls on the dry griddle and smash wafer-thin with a heavy spatula.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Season liberally with salt and black pepper. Cook 2 minutes until dark crispy lacy edges form, then scrape and flip.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Top immediately with smoked gouda and caramelized onions. Stack two patties on toasted buns spread with burger sauce.',
        imageUrl: '',
      },
    ],
    tags: ['Burger', 'American', 'Beef', 'Quick Dinner', 'Comfort Food'],
  },
  {
    authorEmail: 'julia@recipehub.com',
    title: 'Roasted Chickpea & Avocado Buddha Bowl',
    description: 'Warm spiced crispy roasted chickpeas, tender quinoa, sliced hass avocado, and baby greens tossed in a creamy lemon tahini dressing.',
    coverUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Mediterranean',
    diet: 'Vegan',
    cookTime: 20,
    servings: 2,
    difficulty: 'easy',
    ingredients: [
      { name: 'Canned Chickpeas', qty: 1, unit: 'piece', notes: 'can, drained and rinsed' },
      { name: 'Cooked Quinoa', qty: 1.5, unit: 'cup', notes: '' },
      { name: 'Hass Avocado', qty: 1, unit: 'piece', notes: 'sliced' },
      { name: 'Baby Arugula', qty: 2, unit: 'cup', notes: '' },
      { name: 'Tahini', qty: 3, unit: 'tablespoon', notes: '' },
      { name: 'Fresh Lemon Juice', qty: 2, unit: 'tablespoon', notes: '' },
      { name: 'Ground Cumin', qty: 1, unit: 'teaspoon', notes: '' },
      { name: 'Olive Oil', qty: 1, unit: 'tablespoon', notes: '' },
    ],
    steps: [
      {
        order: 1,
        text: 'Toss dry chickpeas with olive oil, cumin, garlic powder, and sea salt. Roast at 400°F (200°C) for 20 minutes until crisp.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Whisk tahini, lemon juice, minced garlic, warm water, and salt until a creamy, pourable dressing forms.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Assemble bowls with a base of warm fluffy quinoa and fresh peppery baby arugula.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Top with sliced ripe avocado, roasted spiced chickpeas, and hemp seeds.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Drizzle generously with lemon tahini dressing and enjoy fresh.',
        imageUrl: '',
      },
    ],
    tags: ['Vegan', 'Salad', 'Healthy', 'Gluten-Free', 'Quick Lunch'],
  },
  {
    authorEmail: 'marco@recipehub.com',
    title: 'Garlic Herb Butter Pan-Seared Salmon',
    description: 'Crispy skin salmon fillets basted in garlic thyme butter and fresh lemon juice, ready on the dinner table in under 20 minutes.',
    coverUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'Mediterranean',
    diet: 'Keto',
    cookTime: 18,
    servings: 2,
    difficulty: 'easy',
    ingredients: [
      { name: 'Fresh Salmon Fillets', qty: 2, unit: 'piece', notes: 'skin on' },
      { name: 'Unsalted Butter', qty: 2, unit: 'tablespoon', notes: '' },
      { name: 'Garlic', qty: 3, unit: 'clove', notes: 'lightly crushed' },
      { name: 'Fresh Thyme Sprigs', qty: 4, unit: 'piece', notes: '' },
      { name: 'Fresh Lemon', qty: 1, unit: 'piece', notes: 'sliced' },
      { name: 'Olive Oil', qty: 1, unit: 'tablespoon', notes: '' },
    ],
    steps: [
      {
        order: 1,
        text: 'Pat salmon skin completely dry with paper towels. Season both sides with fine salt and black pepper.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Heat olive oil in a stainless or non-stick skillet over medium-high heat until shimmering. Place salmon skin-side down.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Press down gently with a spatula for 20 seconds. Sear for 5-6 minutes until skin is crackling crisp and 80% cooked through.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Flip carefully, add butter, crushed garlic, and fresh thyme sprigs. Tilt pan and baste the salmon with frothing butter for 90 seconds.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Squeeze fresh lemon juice over the top and transfer to plates immediately.',
        imageUrl: '',
      },
    ],
    tags: ['Seafood', 'Salmon', 'Keto', 'Quick Dinner', 'Gluten-Free'],
  },
  {
    authorEmail: 'marco@recipehub.com',
    title: 'Classic French Beef Bourguignon',
    description: 'Tender beef chuck braised low and slow in a full-bodied red Burgundy wine with pearl onions, cremini mushrooms, and smoky lardons.',
    coverUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'French',
    diet: 'None',
    cookTime: 90,
    servings: 6,
    difficulty: 'hard',
    ingredients: [
      { name: 'Beef Chuck Roast', qty: 1.5, unit: 'kg', notes: 'cut into 2-inch chunks' },
      { name: 'Dry Red Wine', qty: 750, unit: 'ml', notes: 'Pinot Noir or Burgundy' },
      { name: 'Beef Stock', qty: 2, unit: 'cup', notes: '' },
      { name: 'Bacon Lardons', qty: 200, unit: 'g', notes: 'thick cut' },
      { name: 'Cremini Mushrooms', qty: 350, unit: 'g', notes: 'quartered' },
      { name: 'Pearl Onions', qty: 200, unit: 'g', notes: 'peeled' },
      { name: 'Carrots', qty: 3, unit: 'piece', notes: 'cut into 1-inch pieces' },
      { name: 'Tomato Paste', qty: 2, unit: 'tablespoon', notes: '' },
    ],
    steps: [
      {
        order: 1,
        text: 'Fry bacon lardons in a heavy Dutch oven until crisp. Remove lardons and reserve rendered fat.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Dry beef pieces and sear in batches in the hot bacon fat until deeply browned on all sides. Set aside.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'Sauté carrots and onions, stir in tomato paste and flour. Pour in the red wine and beef stock, scraping up flavorful browned fond from bottom.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Return beef and lardons, add bouquet garni. Cover tightly and braise at 325°F (160°C) for 2.5 to 3 hours until meltingly tender.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'In the final 20 minutes, sauté mushrooms and pearl onions in butter and fold into the stew. Serve with buttery mashed potatoes.',
        imageUrl: '',
      },
    ],
    tags: ['French', 'Beef', 'Slow Cook', 'Classic', 'Wine'],
  },
  {
    authorEmail: 'julia@recipehub.com',
    title: 'Fluffy Blueberry Ricotta Pancakes',
    description: 'Pillowy cloud-like pancakes made with whole-milk ricotta, fresh Meyer lemon zest, and bursting sweet wild blueberries.',
    coverUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&q=80',
    cuisine: 'American',
    diet: 'Vegetarian',
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'All-Purpose Flour', qty: 2, unit: 'cup', notes: '' },
      { name: 'Whole Milk Ricotta Cheese', qty: 1, unit: 'cup', notes: '' },
      { name: 'Whole Milk', qty: 1, unit: 'cup', notes: '' },
      { name: 'Fresh Blueberries', qty: 1.5, unit: 'cup', notes: '' },
      { name: 'Large Eggs', qty: 2, unit: 'piece', notes: 'whites separated and whipped' },
      { name: 'Lemon Zest', qty: 1, unit: 'tablespoon', notes: 'freshly grated' },
      { name: 'Granulated Sugar', qty: 3, unit: 'tablespoon', notes: '' },
      { name: 'Pure Maple Syrup', qty: 0.5, unit: 'cup', notes: 'for serving' },
    ],
    steps: [
      {
        order: 1,
        text: 'Whisk egg yolks, ricotta, milk, sugar, and lemon zest in a large mixing bowl until smooth.',
        imageUrl: '',
      },
      {
        order: 2,
        text: 'Gently fold in flour, baking powder, and a pinch of salt until barely combined.',
        imageUrl: '',
      },
      {
        order: 3,
        text: 'In a separate bowl, whip egg whites to soft peaks. Gently fold whipped whites into batter for maximum fluffiness.',
        imageUrl: '',
      },
      {
        order: 4,
        text: 'Drop 1/3 cup batter onto a buttered griddle over medium heat. Stud with fresh blueberries.',
        imageUrl: '',
      },
      {
        order: 5,
        text: 'Cook 3 minutes until bubbles burst on surface, flip and cook 2 minutes more. Serve warm drenched in real maple syrup.',
        imageUrl: '',
      },
    ],
    tags: ['Breakfast', 'Pancakes', 'Brunch', 'Vegetarian', 'Sweet'],
  },
];

export async function runSeed(customUri = null) {
  try {
    const uri = customUri || config.mongodbUri;
    console.log(`[Seed] Connecting to MongoDB: ${uri}`);
    await mongoose.connect(uri);

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Recipe.deleteMany({}),
      Review.deleteMany({}),
      Collection.deleteMany({}),
      Follow.deleteMany({}),
      Like.deleteMany({}),
    ]);

    console.log('[Seed] Creating demo users...');
    const userMap = new Map();
    for (const u of seedUsers) {
      const passwordHash = await User.hashPassword(DEMO_PASSWORD);
      const createdUser = await User.create({
        name: u.name,
        email: u.email,
        passwordHash,
        bio: u.bio,
        avatarUrl: u.avatarUrl,
      });
      userMap.set(u.email, createdUser);
      console.log(`  ✓ Created user: ${u.email} (${u.name})`);
    }

    const alex = userMap.get('demo@recipehub.com');
    const julia = userMap.get('julia@recipehub.com');
    const marco = userMap.get('marco@recipehub.com');

    // Follow relationships
    console.log('[Seed] Establishing follow relationships...');
    await Follow.create([
      { followerId: alex._id, followingId: marco._id },
      { followerId: alex._id, followingId: julia._id },
      { followerId: julia._id, followingId: marco._id },
      { followerId: marco._id, followingId: alex._id },
    ]);
    await User.findByIdAndUpdate(marco._id, { followersCount: 2, followingCount: 1 });
    await User.findByIdAndUpdate(julia._id, { followersCount: 1, followingCount: 1 });
    await User.findByIdAndUpdate(alex._id, { followersCount: 1, followingCount: 2 });

    console.log('[Seed] Seeding 12+ mouthwatering recipes...');
    const createdRecipes = [];
    for (const r of seedRecipesData) {
      const author = userMap.get(r.authorEmail) || alex;
      const baseSlug = slugify(r.title, { lower: true, strict: true });
      const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;

      const recipeDoc = await Recipe.create({
        authorId: author._id,
        title: r.title,
        slug,
        description: r.description,
        coverUrl: r.coverUrl,
        cuisine: r.cuisine,
        diet: r.diet,
        cookTime: r.cookTime,
        servings: r.servings,
        difficulty: r.difficulty,
        ingredients: r.ingredients,
        steps: r.steps,
        tags: r.tags,
      });

      createdRecipes.push(recipeDoc);
      console.log(`  ✓ Created recipe: ${r.title} [${r.cuisine} / ${r.diet}]`);
    }

    console.log('[Seed] Adding realistic reviews, ratings, and helpful votes...');
    const sampleReviews = [
      {
        recipeIdx: 0, // Margherita
        userId: alex._id,
        rating: 5,
        comment: 'Absolutely phenomenal dough recipe! The crust had that iconic Neapolitan leopard spotting. Best homemade pizza I have made yet.',
      },
      {
        recipeIdx: 0, // Margherita
        userId: julia._id,
        rating: 5,
        comment: 'Simple, pure ingredients. The tip about hand-crushing the San Marzano tomatoes made all the difference.',
      },
      {
        recipeIdx: 1, // Tuscan Chicken
        userId: marco._id,
        rating: 5,
        comment: 'Rich, luscious, and flavorful. The balance of sun-dried tomatoes and heavy cream is spot on. Whole family loved it!',
      },
      {
        recipeIdx: 1, // Tuscan Chicken
        userId: julia._id,
        rating: 4,
        comment: 'Very tasty quick weeknight dinner! I added a pinch of red pepper flakes for subtle heat.',
      },
      {
        recipeIdx: 3, // Thai Green Curry
        userId: alex._id,
        rating: 5,
        comment: 'The crispy tofu texture was restaurant grade. Aromatic, fragrant, and vibrant green color.',
      },
      {
        recipeIdx: 6, // Shakshuka
        userId: alex._id,
        rating: 5,
        comment: 'The poached eggs were cooked to perfection with runny yolks for dipping crusty bread. Sunday brunch champion.',
      },
    ];

    for (const rev of sampleReviews) {
      const rec = createdRecipes[rev.recipeIdx];
      if (rec) {
        await Review.create({
          recipeId: rec._id,
          userId: rev.userId,
          rating: rev.rating,
          comment: rev.comment,
          helpfulCount: 2,
        });
        await recalculateRecipeRating(rec._id);
      }
    }

    console.log('[Seed] Adding sample user collections...');
    await Collection.create([
      {
        userId: alex._id,
        name: 'Weeknight Quick Dinners',
        description: 'Flavorful meals ready in 30 minutes or less for busy days.',
        recipeIds: [createdRecipes[1]._id, createdRecipes[3]._id, createdRecipes[6]._id],
      },
      {
        userId: alex._id,
        name: 'Italian Feast Favorites',
        description: 'Authentic pastas, slow-simmered sauces, and artisan crusts.',
        recipeIds: [createdRecipes[0]._id, createdRecipes[1]._id],
      },
      {
        userId: julia._id,
        name: 'Healthy Plant-Forward Meals',
        description: 'Vibrant vegetarian and vegan bowls full of energy and flavor.',
        recipeIds: [createdRecipes[3]._id, createdRecipes[4]._id, createdRecipes[8]._id],
      },
    ]);

    // Give some initial likes
    console.log('[Seed] Adding likes to recipes...');
    for (let i = 0; i < createdRecipes.length; i++) {
      const rec = createdRecipes[i];
      await Like.create({ recipeId: rec._id, userId: alex._id });
      if (i % 2 === 0) {
        await Like.create({ recipeId: rec._id, userId: julia._id });
      }
      const count = i % 2 === 0 ? 2 : 1;
      await Recipe.findByIdAndUpdate(rec._id, { likesCount: count });
    }

    console.log('===============================================');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log(`👤 Demo Account 1: demo@recipehub.com (Password: ${DEMO_PASSWORD})`);
    console.log(`👤 Demo Account 2: julia@recipehub.com (Password: ${DEMO_PASSWORD})`);
    console.log(`👤 Demo Account 3: marco@recipehub.com (Password: ${DEMO_PASSWORD})`);
    console.log(`🍲 12 Recipes across 6 Cuisines and 5 Diets created`);
    console.log('===============================================');
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
    throw error;
  }
}

// Execute directly if run as main script
if (process.argv[1]?.endsWith('seed.js')) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
