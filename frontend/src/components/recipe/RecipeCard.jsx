import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Users, Heart, Bookmark, Share2 } from 'lucide-react';
import { RatingStars } from '../common/RatingStars.jsx';
import { getOptimizedImageUrl } from '../../utils/cloudinary.js';
import { recipeService } from '../../services/recipeService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export const RecipeCard = ({ recipe, onSaveToCollection = null, onShare = null }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [isLiked, setIsLiked] = useState(recipe.isLiked || false);
  const [likesCount, setLikesCount] = useState(recipe.likesCount || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleLikeToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please log in to like this recipe.');
      navigate('/login');
      return;
    }

    if (isLiking) return;
    setIsLiking(true);

    try {
      if (isLiked) {
        const res = await recipeService.unlikeRecipe(recipe._id);
        setIsLiked(false);
        setLikesCount(res.likesCount);
      } else {
        const res = await recipeService.likeRecipe(recipe._id);
        setIsLiked(true);
        setLikesCount(res.likesCount);
      }
    } catch (err) {
      toast.error('Unable to update like status.');
    } finally {
      setIsLiking(false);
    }
  };

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please log in to save recipes to your collections.');
      navigate('/login');
      return;
    }
    if (onSaveToCollection) {
      onSaveToCollection(recipe);
    }
  };

  const handleShareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onShare) {
      onShare(recipe);
    }
  };

  const author = recipe.authorId || {};
  const authorName = author.name || 'Community Cook';
  const authorAvatar =
    author.avatarUrl ||
    `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(authorName)}`;

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
      {/* Cover Image Container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
        <Link to={`/recipes/${recipe.slug || recipe._id}`}>
          <img
            src={getOptimizedImageUrl(recipe.coverUrl, { width: 600, height: 375 })}
            alt={recipe.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 pointer-events-none">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md text-stone-800 shadow-sm">
            {recipe.cuisine}
          </span>
          {recipe.diet && recipe.diet !== 'None' && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-700/90 backdrop-blur-md text-white shadow-sm">
              {recipe.diet}
            </span>
          )}
        </div>

        {/* Floating Quick Action Buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition">
          <button
            onClick={handleLikeToggle}
            className={`p-2 rounded-full backdrop-blur-md shadow-md transition ${
              isLiked
                ? 'bg-rose-500 text-white'
                : 'bg-white/80 hover:bg-white text-stone-700 hover:text-rose-600'
            }`}
            title={isLiked ? 'Unlike recipe' : 'Like recipe'}
            aria-label="Like recipe"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleSaveClick}
            className="p-2 rounded-full bg-white/80 hover:bg-white text-stone-700 hover:text-primary-700 backdrop-blur-md shadow-md transition"
            title="Save to collection"
            aria-label="Save recipe to collection"
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>

        {/* Cook Time & Difficulty Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-xl">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span>{recipe.cookTime} mins</span>
          </div>
          <div className="flex items-center gap-1.5 capitalize">
            <span>{recipe.difficulty}</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating */}
          <div className="flex items-center justify-between mb-2">
            <RatingStars
              rating={recipe.avgRating || 0}
              showNumber={true}
              ratingCount={recipe.ratingCount || 0}
              size="w-3.5 h-3.5"
            />
            {likesCount > 0 && (
              <span className="text-xs font-semibold text-stone-500 flex items-center gap-1">
                <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> {likesCount}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-display font-bold text-lg text-stone-900 group-hover:text-primary-700 transition leading-snug line-clamp-2 mb-2">
            <Link to={`/recipes/${recipe.slug || recipe._id}`}>{recipe.title}</Link>
          </h3>

          {/* Snippet */}
          <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-4">
            {recipe.description}
          </p>
        </div>

        {/* Card Footer: Author Info & Share */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
          <Link
            to={`/users/${author._id || ''}`}
            className="flex items-center gap-2 hover:opacity-80 transition"
          >
            <img
              src={authorAvatar}
              alt={authorName}
              className="w-7 h-7 rounded-full object-cover border border-stone-200"
            />
            <span className="text-xs font-medium text-stone-700 truncate max-w-[130px]">
              {authorName}
            </span>
          </Link>

          <button
            onClick={handleShareClick}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition"
            title="Share Recipe"
            aria-label="Share Recipe"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
