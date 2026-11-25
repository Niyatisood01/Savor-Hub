import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, GripVertical } from 'lucide-react';

export const IngredientList = ({ ingredients, onChange }) => {
  const handleAdd = () => {
    onChange([
      ...ingredients,
      { name: '', qty: '', unit: '', notes: '' },
    ]);
  };

  const handleRemove = (index) => {
    if (ingredients.length <= 1) return;
    onChange(ingredients.filter((_, idx) => idx !== index));
  };

  const handleChange = (index, field, value) => {
    const updated = [...ingredients];
    updated[index][field] = value;
    onChange(updated);
  };

  const handleMove = (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= ingredients.length) return;

    const updated = [...ingredients];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
          Ingredients <span className="text-rose-500">*</span>
        </label>
        <span className="text-xs text-stone-400">
          At least 1 ingredient required
        </span>
      </div>

      <div className="space-y-2">
        {ingredients.map((ing, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2 bg-stone-50 rounded-2xl border border-stone-200/80 group focus-within:border-primary-400 transition"
          >
            {/* Reorder Buttons */}
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMove(idx, 'up')}
                className="p-1 rounded text-stone-400 hover:text-stone-700 disabled:opacity-20 transition"
                title="Move up"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={idx === ingredients.length - 1}
                onClick={() => handleMove(idx, 'down')}
                className="p-1 rounded text-stone-400 hover:text-stone-700 disabled:opacity-20 transition"
                title="Move down"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>

            {/* Qty Input */}
            <div className="w-20">
              <input
                type="number"
                step="any"
                min="0"
                required
                placeholder="Qty"
                value={ing.qty}
                onChange={(e) => handleChange(idx, 'qty', e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
              />
            </div>

            {/* Unit Input */}
            <div className="w-28">
              <input
                type="text"
                placeholder="Unit (g, cup, tbsp)"
                value={ing.unit}
                onChange={(e) => handleChange(idx, 'unit', e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
              />
            </div>

            {/* Name Input */}
            <div className="flex-1 min-w-[140px]">
              <input
                type="text"
                required
                placeholder="Ingredient name (e.g. Extra Virgin Olive Oil)"
                value={ing.name}
                onChange={(e) => handleChange(idx, 'name', e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
              />
            </div>

            {/* Notes Input */}
            <div className="w-32 hidden sm:block">
              <input
                type="text"
                placeholder="Notes (optional)"
                value={ing.notes || ''}
                onChange={(e) => handleChange(idx, 'notes', e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl px-2.5 py-2 text-xs text-stone-600 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
              />
            </div>

            {/* Remove Button */}
            <button
              type="button"
              disabled={ingredients.length <= 1}
              onClick={() => handleRemove(idx)}
              className="p-2 text-stone-400 hover:text-rose-600 disabled:opacity-20 rounded-xl transition"
              title="Remove ingredient"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 hover:border-primary-600 text-stone-700 hover:text-primary-700 text-xs font-bold transition"
      >
        <Plus className="w-4 h-4" /> Add Ingredient
      </button>
    </div>
  );
};
