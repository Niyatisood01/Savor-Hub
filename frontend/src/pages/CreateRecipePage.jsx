import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecipeForm } from '../components/recipe/RecipeForm.jsx';
import { recipeService } from '../services/recipeService.js';
import { useToast } from '../context/ToastContext.jsx';
import { PlusCircle } from 'lucide-react';

export const CreateRecipePage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const res = await recipeService.createRecipe(formData);
      toast.success('Your recipe has been published to the community!');
      navigate(`/recipes/${res.recipe.slug || res.recipe._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish recipe.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100 text-primary-900 text-xs font-bold mb-2">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Community Recipe Publisher</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
          Share a Recipe
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Add your ingredients, step-by-step instructions, and photos. Help fellow foodies master your dish!
        </p>
      </div>

      <RecipeForm onSubmit={handleSubmit} isSubmitting={isSubmitting} mode="create" />
    </div>
  );
};
