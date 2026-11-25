import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RecipeForm } from '../components/recipe/RecipeForm.jsx';
import { recipeService } from '../services/recipeService.js';
import { RecipeDetailSkeleton } from '../components/common/LoadingSkeleton.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Edit } from 'lucide-react';

export const EditRecipePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [recipe, setRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadRecipe = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await recipeService.getRecipeByIdOrSlug(id);
        const rec = res.recipe;

        // Check ownership
        if (user && rec.authorId && (rec.authorId._id || rec.authorId) !== user._id) {
          toast.error('You are not authorized to edit this recipe.');
          navigate(`/recipes/${id}`);
          return;
        }

        setRecipe(rec);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load recipe.');
      } finally {
        setIsLoading(false);
      }
    };

    loadRecipe();
  }, [id, user]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const res = await recipeService.updateRecipe(recipe._id, formData);
      toast.success('Recipe updated successfully!');
      navigate(`/recipes/${res.recipe.slug || res.recipe._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update recipe.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <RecipeDetailSkeleton />;
  if (error || !recipe) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-200 text-stone-800 text-xs font-bold mb-2">
          <Edit className="w-3.5 h-3.5" />
          <span>Edit Recipe</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
          Edit Recipe: {recipe.title}
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Update ingredients, refine step instructions, or replace photos.
        </p>
      </div>

      <RecipeForm
        initialData={recipe}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        mode="edit"
      />
    </div>
  );
};
