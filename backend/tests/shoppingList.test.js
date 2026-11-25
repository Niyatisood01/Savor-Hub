import { describe, it, expect } from 'vitest';
import { generateScaledShoppingList } from '../src/services/shoppingListService.js';

describe('Shopping List Service', () => {
  it('correctly scales ingredients proportionally to desired servings', () => {
    const mockRecipe = {
      _id: 'recipe_1',
      title: 'Pancake Stack',
      servings: 4,
      ingredients: [
        { name: 'Flour', qty: 200, unit: 'g' },
        { name: 'Milk', qty: 300, unit: 'ml' },
        { name: 'Eggs', qty: 2, unit: 'piece' },
      ],
    };

    // Scale from 4 servings to 8 servings (factor of 2)
    const result = generateScaledShoppingList([
      { recipe: mockRecipe, desiredServings: 8 },
    ]);

    expect(result.items.length).toBe(3);
    const flour = result.items.find((i) => i.name.toLowerCase().includes('flour'));
    const milk = result.items.find((i) => i.name.toLowerCase().includes('milk'));
    const eggs = result.items.find((i) => i.name.toLowerCase().includes('egg'));

    expect(flour.qty).toBe(400); // 200 * 8 / 4
    expect(milk.qty).toBe(600); // 300 * 8 / 4
    expect(eggs.qty).toBe(4); // 2 * 8 / 4
  });

  it('combines compatible ingredients with identical or normalized units', () => {
    const recipeA = {
      _id: 'a',
      title: 'Recipe A',
      servings: 2,
      ingredients: [
        { name: 'Garlic', qty: 2, unit: 'cloves' },
        { name: 'Olive Oil', qty: 2, unit: 'tbsp' },
      ],
    };

    const recipeB = {
      _id: 'b',
      title: 'Recipe B',
      servings: 2,
      ingredients: [
        { name: 'Garlic', qty: 3, unit: 'clove' },
        { name: 'Olive Oil', qty: 1, unit: 'tablespoon' },
      ],
    };

    const result = generateScaledShoppingList([
      { recipe: recipeA, desiredServings: 2 },
      { recipe: recipeB, desiredServings: 2 },
    ]);

    // Should merge into 2 aggregated items
    expect(result.items.length).toBe(2);

    const garlic = result.items.find((i) => i.normName.includes('garlic'));
    const oil = result.items.find((i) => i.normName.includes('olive oil'));

    expect(garlic.qty).toBe(5); // 2 + 3 cloves
    expect(oil.qty).toBe(3); // 2 + 1 tablespoons
    expect(garlic.recipes.length).toBe(2);
  });
});
