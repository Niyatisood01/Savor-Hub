import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageUploader } from './ImageUploader.jsx';
import { IngredientList } from './IngredientList.jsx';
import { CookingSteps } from './CookingSteps.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Loader2, Sparkles, Tag, X } from 'lucide-react';

const CUISINES = ['Italian', 'Mexican', 'Asian', 'Indian', 'Mediterranean', 'American', 'French', 'Middle Eastern', 'Other'];
const DIETS = ['None', 'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free', 'Low-Carb'];

export const RecipeForm = ({
  initialData = {},
  onSubmit,
  isSubmitting = false,
  mode = 'create',
}) => {
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState(initialData.title || '');
  const [description, setDescription] = useState(initialData.description || '');
  const [coverUrl, setCoverUrl] = useState(initialData.coverUrl || '');
  const [coverPublicId, setCoverPublicId] = useState(initialData.coverPublicId || '');
  const [cuisine, setCuisine] = useState(initialData.cuisine || 'Italian');
  const [diet, setDiet] = useState(initialData.diet || 'None');
  const [cookTime, setCookTime] = useState(initialData.cookTime || 30);
  const [servings, setServings] = useState(initialData.servings || 4);
  const [difficulty, setDifficulty] = useState(initialData.difficulty || 'medium');
  const [tags, setTags] = useState(initialData.tags || ['Dinner', 'Easy']);
  const [tagInput, setTagInput] = useState('');

  const [ingredients, setIngredients] = useState(
    initialData.ingredients && initialData.ingredients.length > 0
      ? initialData.ingredients
      : [
          { name: '', qty: '', unit: '', notes: '' },
          { name: '', qty: '', unit: '', notes: '' },
        ]
  );

  const [steps, setSteps] = useState(
    initialData.steps && initialData.steps.length > 0
      ? initialData.steps
      : [
          { order: 1, text: '', imageUrl: '', imagePublicId: '' },
          { order: 2, text: '', imageUrl: '', imagePublicId: '' },
        ]
  );

  const handleAddTag = (e) => {
    e.preventDefault();
    const clean = tagInput.trim();
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!coverUrl) {
      toast.error('Please upload a cover image for your recipe.');
      return;
    }

    const validIngredients = ingredients.filter((ing) => ing.name && ing.name.trim());
    if (validIngredients.length === 0) {
      toast.error('Please add at least one valid ingredient.');
      return;
    }

    const validSteps = steps.filter((s) => s.text && s.text.trim());
    if (validSteps.length === 0) {
      toast.error('Please add at least one step with instructions.');
      return;
    }

    const formattedIngredients = validIngredients.map((ing) => ({
      name: ing.name.trim(),
      qty: Number(ing.qty) || 1,
      unit: (ing.unit || '').trim(),
      notes: (ing.notes || '').trim(),
    }));

    const formattedSteps = validSteps.map((s, idx) => ({
      order: idx + 1,
      text: s.text.trim(),
      imageUrl: s.imageUrl || '',
      imagePublicId: s.imagePublicId || '',
    }));

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      coverUrl,
      coverPublicId,
      cuisine,
      diet,
      cookTime: Number(cookTime),
      servings: Number(servings),
      difficulty,
      ingredients: formattedIngredients,
      steps: formattedSteps,
      tags,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Cover Image Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-xl text-stone-900 border-b border-stone-100 pb-3">
          1. Cover Image & Photography
        </h2>
        <ImageUploader
          value={coverUrl}
          onChange={(url, publicId) => {
            setCoverUrl(url);
            setCoverPublicId(publicId);
          }}
          label="Recipe Cover Image *"
          aspectRatio="aspect-[16/9]"
        />
      </div>

      {/* 2. Basic Info Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-6">
        <h2 className="font-display font-bold text-xl text-stone-900 border-b border-stone-100 pb-3">
          2. Recipe Overview
        </h2>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Recipe Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={120}
            placeholder="e.g. Creamy Tuscan Garlic Butter Chicken"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Description / Story <span className="text-rose-500">*</span>
          </label>
          <textarea
            required
            rows={3}
            maxLength={1000}
            placeholder="Describe what makes this dish special, flavor profile, or serving suggestions..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30 focus:bg-white transition leading-relaxed"
          />
        </div>

        {/* Cuisines, Diets, Time, Servings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
              Cuisine <span className="text-rose-500">*</span>
            </label>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
            >
              {CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
              Dietary Category
            </label>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
            >
              {DIETS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
              Cook Time (minutes) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
              Servings <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
            />
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-3 max-w-sm">
            {['easy', 'medium', 'hard'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`py-2 rounded-xl text-xs font-bold capitalize transition ${
                  difficulty === lvl
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Tags (e.g. Quick Dinner, Comfort Food, Gluten-Free)
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800 border border-stone-200"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="text-stone-400 hover:text-stone-700"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-xs">
            <input
              type="text"
              placeholder="Add tag and press Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag(e);
                }
              }}
              className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 rounded-xl text-xs font-bold text-stone-800 transition"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {/* 3. Ingredients Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm">
        <h2 className="font-display font-bold text-xl text-stone-900 border-b border-stone-100 pb-3 mb-4">
          3. Ingredients List
        </h2>
        <IngredientList ingredients={ingredients} onChange={setIngredients} />
      </div>

      {/* 4. Steps Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm">
        <h2 className="font-display font-bold text-xl text-stone-900 border-b border-stone-100 pb-3 mb-4">
          4. Preparation & Cooking Steps
        </h2>
        <CookingSteps steps={steps} onChange={setSteps} />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-6 py-3 rounded-2xl border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-100 transition"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-primary-700 hover:bg-primary-800 text-white font-bold text-sm shadow-md transition hover:shadow-lg disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving Recipe...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {mode === 'create' ? 'Publish Recipe to Community' : 'Save Changes'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};
