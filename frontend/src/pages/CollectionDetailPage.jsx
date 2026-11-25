import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { collectionService } from '../services/collectionService.js';
import { RecipeGrid } from '../components/recipe/RecipeGrid.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { RecipeDetailSkeleton } from '../components/common/LoadingSkeleton.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Bookmark, ArrowLeft, Trash2, Lock, Plus } from 'lucide-react';

export const CollectionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [collection, setCollection] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    loadCollection();
  }, [id]);

  const loadCollection = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await collectionService.getCollectionById(id);
      setCollection(res.collection);
      setRecipes(res.collection.recipeIds || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load collection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveRecipe = async (recipeId) => {
    try {
      await collectionService.removeRecipeFromCollection(id, recipeId);
      setRecipes((prev) => prev.filter((r) => r._id !== recipeId));
      toast.success('Recipe removed from collection.');
    } catch (err) {
      toast.error('Failed to remove recipe.');
    }
  };

  const handleDeleteCollection = async () => {
    try {
      await collectionService.deleteCollection(id);
      toast.success('Collection deleted.');
      navigate('/collections');
    } catch (err) {
      toast.error('Failed to delete collection.');
    }
  };

  if (isLoading) return <RecipeDetailSkeleton />;
  if (error || !collection) return <ErrorMessage message={error} onRetry={loadCollection} />;

  const isOwner = user && collection.userId && (user._id === collection.userId._id || user._id === collection.userId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <Link
        to="/collections"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to My Collections
      </Link>

      {/* Collection Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-100 text-primary-800">
              Cookbook Collection
            </span>
            {collection.isPrivate && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
                <Lock className="w-3 h-3" /> Private
              </span>
            )}
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
            {collection.name}
          </h1>

          {collection.description && (
            <p className="text-xs text-stone-500 max-w-2xl leading-relaxed">
              {collection.description}
            </p>
          )}

          <p className="text-xs font-semibold text-stone-400">
            Contains {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
          </p>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-800 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Recipes
            </Link>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
              title="Delete Collection"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Recipes in collection */}
      <RecipeGrid
        recipes={recipes}
        emptyTitle="This collection is empty"
        emptyMessage="Browse our community recipes and click the Bookmark icon to save dishes into this collection!"
      />

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Delete Collection"
        message={`Are you sure you want to delete "${collection.name}"?`}
        confirmLabel="Delete Collection"
        onConfirm={handleDeleteCollection}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </div>
  );
};
