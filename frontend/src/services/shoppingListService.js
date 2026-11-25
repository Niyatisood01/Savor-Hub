import api from './api.js';

const STORAGE_KEY = 'savorhub_shopping_list';

export const shoppingListService = {
  getLocalList() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : { items: [], recipes: [] };
    } catch {
      return { items: [], recipes: [] };
    }
  },

  saveLocalList(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save shopping list to localStorage:', e);
    }
  },

  async generateCombinedList(selections) {
    const res = await api.post('/shopping-list/generate', { selections });
    return res.data;
  },

  addRecipeIngredients(recipe, desiredServings = null) {
    const current = this.getLocalList();
    const servings = desiredServings || recipe.servings || 1;

    // Check if recipe already added
    const existingRecipeIdx = current.recipes.findIndex((r) => r.id === recipe._id);
    if (existingRecipeIdx >= 0) {
      current.recipes[existingRecipeIdx].desiredServings = servings;
    } else {
      current.recipes.push({
        id: recipe._id,
        title: recipe.title,
        originalServings: recipe.servings || 1,
        desiredServings: servings,
      });
    }

    const scaleFactor = servings / (recipe.servings || 1);

    if (Array.isArray(recipe.ingredients)) {
      recipe.ingredients.forEach((ing) => {
        const rawQty = typeof ing.qty === 'number' ? ing.qty : parseFloat(ing.qty);
        const scaledQty = isNaN(rawQty) ? null : Math.round(rawQty * scaleFactor * 100) / 100;

        // Find existing match by name & unit
        const normName = (ing.name || '').trim().toLowerCase();
        const normUnit = (ing.unit || '').trim().toLowerCase();

        const match = current.items.find(
          (item) =>
            item.name.trim().toLowerCase() === normName &&
            (item.unit || '').trim().toLowerCase() === normUnit
        );

        if (match && scaledQty !== null && match.qty !== null) {
          match.qty = Math.round((match.qty + scaledQty) * 100) / 100;
          if (!match.recipes.includes(recipe.title)) {
            match.recipes.push(recipe.title);
          }
        } else {
          current.items.push({
            id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            name: ing.name,
            qty: scaledQty,
            unit: ing.unit || '',
            notes: ing.notes || '',
            checked: false,
            recipes: [recipe.title],
          });
        }
      });
    }

    this.saveLocalList(current);
    return current;
  },

  toggleItemChecked(itemId) {
    const current = this.getLocalList();
    const item = current.items.find((i) => i.id === itemId);
    if (item) {
      item.checked = !item.checked;
      this.saveLocalList(current);
    }
    return current;
  },

  removeItem(itemId) {
    const current = this.getLocalList();
    current.items = current.items.filter((i) => i.id !== itemId);
    this.saveLocalList(current);
    return current;
  },

  clearAll() {
    const empty = { items: [], recipes: [] };
    this.saveLocalList(empty);
    return empty;
  },
};
