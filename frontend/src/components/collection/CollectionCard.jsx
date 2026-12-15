import React from 'react';

import { Link } from  'react-router-dom';
import { Bookmark, Lock, Trash2 } from 'lucide-react';
import { getOptimizedImageUrl } from '../../utils/cloudinary.js';

export const CollectionCard = ({ collection, onDelete = null }) => {
  const recipes = collection.recipeIds || [];
  const recipeCount = recipes.length;

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
      <Link to={`/collections/${collection._id}`} className="block">
        {/* Collage of covers (up to 4 thumbnails) */}
        <div className="aspect-[16/10] bg-stone-100 overflow-hidden relative">
          {recipeCount === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
              <Bookmark className="w-8 h-8 mb-1" />
              <span className="text-xs font-semibold">Empty Collection</span>
            </div>
          ) : recipeCount === 1 ? (
            <img
              src={getOptimizedImageUrl(recipes[0].coverUrl, { width: 500, height: 320 })}
              alt={recipes[0].title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="grid grid-cols-2 grid-rows-2 w-full h-full gap-0.5">
              {recipes.slice(0, 4).map((r, idx) => (
                <img
                  key={idx}
                  src={getOptimizedImageUrl(r.coverUrl, { width: 250, height: 160 })}
                  alt={r.title}
                  className="w-full h-full object-cover"
                />
              ))}
            </div>
          )}

          {collection.isPrivate && (
            <div className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white backdrop-blur-xs">
              <Lock className="w-3.5 h-3.5" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-display font-bold text-lg text-stone-900 group-hover:text-primary-700 transition truncate">
              {collection.name}
            </h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600">
              {recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}
            </span>
          </div>

          {collection.description && (
            <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mt-1">
              {collection.description}
            </p>
          )}
        </div>
      </Link>

      {onDelete && (
        <div className="px-5 pb-4 pt-1 flex justify-end border-t border-stone-50">
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete(collection._id);
            }}
            className="text-xs text-stone-400 hover:text-rose-600 flex items-center gap-1 font-semibold transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Collection
          </button>
        </div>
      )}
    </div>
  );
};



