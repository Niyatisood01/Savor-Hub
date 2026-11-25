import React from 'react';
import { RecipeCard } from './RecipeCard.jsx';
import { RecipeCardSkeleton } from '../common/LoadingSkeleton.jsx';
import { Utensils } from 'lucide-react';

export const RecipeGrid = ({
  recipes = [],
  isLoading = false,
  skeletonCount = 6,
  emptyTitle = 'No recipes found',
  emptyMessage = 'Try adjusting your search criteria or clearing active filters.',
  onSaveToCollection = null,
  onShare = null,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <RecipeCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-lg mx-auto my-8">
        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-terracotta">
          <Utensils className="w-8 h-8" />
        </div>
        <h3 className="font-display font-bold text-xl text-stone-900 mb-2">
          {emptyTitle}
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed max-w-sm mx-auto">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe._id}
          recipe={recipe}
          onSaveToCollection={onSaveToCollection}
          onShare={onShare}
        />
      ))}
    </div>
  );
};
