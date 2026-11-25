import React from 'react';

export const RecipeCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm animate-pulse">
      <div className="h-52 bg-stone-200 w-full" />
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 bg-stone-200 rounded-full w-16" />
          <div className="h-5 bg-stone-200 rounded-full w-20" />
        </div>
        <div className="h-6 bg-stone-200 rounded w-3/4" />
        <div className="h-4 bg-stone-100 rounded w-full" />
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-stone-200" />
            <div className="h-4 bg-stone-200 rounded w-24" />
          </div>
          <div className="h-4 bg-stone-200 rounded w-12" />
        </div>
      </div>
    </div>
  );
};

export const RecipeDetailSkeleton = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-pulse">
      <div className="h-96 bg-stone-200 rounded-3xl w-full" />
      <div className="space-y-4">
        <div className="h-10 bg-stone-200 rounded w-2/3" />
        <div className="flex gap-4">
          <div className="h-6 bg-stone-200 rounded w-32" />
          <div className="h-6 bg-stone-200 rounded w-24" />
        </div>
        <div className="h-20 bg-stone-100 rounded w-full" />
      </div>
    </div>
  );
};
