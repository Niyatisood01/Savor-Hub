/**
 * Normalizes an ingredient unit for compatibility comparison.
 */
function normalizeUnit(unit = '') {
  const clean = unit.trim().toLowerCase();
  const unitMap = {
    tbsp: 'tablespoon',
    tbs: 'tablespoon',
    tablespoons: 'tablespoon',
    tsp: 'teaspoon',
    teaspoons: 'teaspoon',
    cup: 'cup',
    cups: 'cup',
    g: 'g',
    gram: 'g',
    grams: 'g',
    kg: 'kg',
    kilogram: 'kg',
    kilograms: 'kg',
    ml: 'ml',
    milliliter: 'ml',
    milliliters: 'ml',
    l: 'l',
    liter: 'l',
    liters: 'l',
    oz: 'oz',
    ounce: 'oz',
    ounces: 'oz',
    lb: 'lb',
    lbs: 'lb',
    pound: 'lb',
    pounds: 'lb',
    clove: 'clove',
    cloves: 'clove',
    pinch: 'pinch',
    pinches: 'pinch',
    piece: 'piece',
    pieces: 'piece',
  };
  return unitMap[clean] || clean;
}

/**
 * Normalizes an ingredient name for grouping.
 */
function normalizeName(name = '') {
  let clean = name.trim().toLowerCase();
  // Strip simple plurals at the end if word is longer than 4 chars
  if (clean.endsWith('es') && clean.length > 4) {
    clean = clean.slice(0, -2);
  } else if (clean.endsWith('s') && !clean.endsWith('ss') && clean.length > 3) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

/**
 * Generates an aggregated, scaled shopping list from a list of recipe specs:
 * [{ recipe, desiredServings }]
 */
export function generateScaledShoppingList(recipeSelections) {
  const itemMap = new Map();
  const uncombinedItems = [];

  for (const { recipe, desiredServings } of recipeSelections) {
    const originalServings = Number(recipe.servings) || 1;
    const targetServings = Number(desiredServings) || originalServings;
    const scaleFactor = targetServings / originalServings;

    if (!Array.isArray(recipe.ingredients)) continue;

    for (const ing of recipe.ingredients) {
      const rawName = ing.name ? ing.name.trim() : 'Unnamed Ingredient';
      const rawUnit = ing.unit ? ing.unit.trim() : '';
      const rawQty = typeof ing.qty === 'number' ? ing.qty : parseFloat(ing.qty);
      const notes = ing.notes || '';

      if (isNaN(rawQty) || rawQty <= 0) {
        uncombinedItems.push({
          name: rawName,
          qty: null,
          unit: rawUnit,
          notes,
          recipeTitle: recipe.title,
          isScalable: false,
        });
        continue;
      }

      const scaledQty = Math.round(rawQty * scaleFactor * 100) / 100;
      const normUnit = normalizeUnit(rawUnit);
      const normName = normalizeName(rawName);
      const key = `${normName}__${normUnit}`;

      if (itemMap.has(key)) {
        const existing = itemMap.get(key);
        existing.qty = Math.round((existing.qty + scaledQty) * 100) / 100;
        if (notes && !existing.notes.includes(notes)) {
          existing.notes = existing.notes ? `${existing.notes}; ${notes}` : notes;
        }
        if (!existing.recipes.includes(recipe.title)) {
          existing.recipes.push(recipe.title);
        }
      } else {
        itemMap.set(key, {
          id: key,
          name: rawName,
          normName,
          qty: scaledQty,
          unit: rawUnit || normUnit,
          notes,
          recipes: [recipe.title],
          isScalable: true,
          checked: false,
        });
      }
    }
  }

  const combinedItems = Array.from(itemMap.values());

  return {
    items: [...combinedItems, ...uncombinedItems],
    totalItems: combinedItems.length + uncombinedItems.length,
    recipesIncluded: recipeSelections.map((r) => ({
      id: r.recipe._id,
      title: r.recipe.title,
      originalServings: r.recipe.servings,
      desiredServings: r.desiredServings || r.recipe.servings,
    })),
  };
}
