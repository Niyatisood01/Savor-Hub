import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { ImageUploader } from './ImageUploader.jsx';

export const CookingSteps = ({ steps, onChange }) => {
  const handleAdd = () => {
    onChange([
      ...steps,
      { order: steps.length + 1, text: '', imageUrl: '', imagePublicId: '' },
    ]);
  };

  const handleRemove = (index) => {
    if (steps.length <= 1) return;
    const filtered = steps.filter((_, idx) => idx !== index);
    // Re-assign step order
    const reordered = filtered.map((s, idx) => ({ ...s, order: idx + 1 }));
    onChange(reordered);
  };

  const handleTextChange = (index, text) => {
    const updated = [...steps];
    updated[index].text = text;
    onChange(updated);
  };

  const handleImageChange = (index, url, publicId) => {
    const updated = [...steps];
    updated[index].imageUrl = url;
    updated[index].imagePublicId = publicId;
    onChange(updated);
  };

  const handleMove = (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= steps.length) return;

    const updated = [...steps];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);

    // Update order values
    const reindexed = updated.map((s, idx) => ({ ...s, order: idx + 1 }));
    onChange(reindexed);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
          Cooking Steps <span className="text-rose-500">*</span>
        </label>
        <span className="text-xs text-stone-400">
          Add step-by-step instructions with optional photos
        </span>
      </div>

      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-3 transition"
          >
            {/* Step Header */}
            <div className="flex items-center justify-between pb-2 border-b border-stone-200/60">
              <span className="flex items-center gap-2 text-xs font-bold text-stone-800">
                <span className="w-6 h-6 rounded-full bg-primary-700 text-white flex items-center justify-center text-xs">
                  {idx + 1}
                </span>
                Step {idx + 1}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, 'up')}
                  className="p-1 rounded text-stone-400 hover:text-stone-700 disabled:opacity-20 transition"
                  title="Move step up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === steps.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded text-stone-400 hover:text-stone-700 disabled:opacity-20 transition"
                  title="Move step down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={steps.length <= 1}
                  onClick={() => handleRemove(idx)}
                  className="p-1 text-stone-400 hover:text-rose-600 disabled:opacity-20 rounded transition ml-2"
                  title="Remove step"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Instruction Textarea */}
            <textarea
              required
              rows={3}
              placeholder={`Describe Step ${idx + 1}... (e.g. Sauté the minced garlic until fragrant, about 1 minute)`}
              value={step.text}
              onChange={(e) => handleTextChange(idx, e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30 leading-relaxed"
            />

            {/* Optional Step Photo */}
            <div className="max-w-xs">
              <ImageUploader
                value={step.imageUrl}
                onChange={(url, publicId) => handleImageChange(idx, url, publicId)}
                folder="steps"
                label="Optional Step Photo"
                aspectRatio="aspect-[16/9]"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-stone-300 hover:border-primary-600 text-stone-700 hover:text-primary-700 text-xs font-bold transition"
      >
        <Plus className="w-4 h-4" /> Add Next Step
      </button>
    </div>
  );
};
