import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { recipeService } from '../services/recipeService.js';
import { reviewService } from '../services/reviewService.js';
import { shoppingListService } from '../services/shoppingListService.js';
import { RatingStars } from '../components/common/RatingStars.jsx';
import { ReviewCard } from '../components/review/ReviewCard.jsx';
import { ReviewForm } from '../components/review/ReviewForm.jsx';
import { FollowButton } from '../components/user/FollowButton.jsx';
import { SaveToCollectionModal } from '../components/recipe/SaveToCollectionModal.jsx';
import { ShareModal } from '../components/recipe/ShareModal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { RecipeDetailSkeleton } from '../components/common/LoadingSkeleton.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinary.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  Clock,
  Users,
  Heart,
  Bookmark,
  Share2,
  Edit,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Check,
  Utensils,
  ChevronRight,
  Flame,
} from 'lucide-react';

export const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [recipe, setRecipe] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewDistribution, setReviewDistribution] = useState({});
  const [userReview, setUserReview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dynamic Serving Scaler
  const [desiredServings, setDesiredServings] = useState(4);
  const [checkedIngredients, setCheckedIngredients] = useState({});

  // Interaction states
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);

  // Modals
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    loadRecipeDetails();
  }, [id]);

  const loadRecipeDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [recipeRes, reviewRes] = await Promise.all([
        recipeService.getRecipeByIdOrSlug(id),
        reviewService.getRecipeReviews(id),
      ]);

      const rec = recipeRes.recipe;
      setRecipe(rec);
      setDesiredServings(rec.servings || 4);
      setIsLiked(Boolean(rec.isLiked));
      setLikesCount(rec.likesCount || 0);

      setReviews(reviewRes.reviews || []);
      setReviewDistribution(reviewRes.distribution || {});
      setUserReview(reviewRes.userReview || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load recipe details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLikeToggle = async () => {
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
      toast.error('Unable to update like.');
    } finally {
      setIsLiking(false);
    }
  };

  const handleServingsChange = (delta) => {
    const updated = Math.max(1, desiredServings + delta);
    setDesiredServings(updated);
  };

  const toggleIngredientCheck = (idx) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleAddToShoppingList = () => {
    shoppingListService.addRecipeIngredients(recipe, desiredServings);
    toast.success(`Added ingredients for ${desiredServings} servings to your shopping list!`);
  };

  const handleReviewSubmit = async (reviewData) => {
    if (!isAuthenticated) {
      toast.info('Please log in to write a review.');
      navigate('/login');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await reviewService.addOrUpdateReview(recipe._id, reviewData);
      toast.success(res.message);
      setIsEditingReview(false);
      // Refresh reviews & aggregate rating
      const reviewRes = await reviewService.getRecipeReviews(recipe._id);
      setReviews(reviewRes.reviews || []);
      setReviewDistribution(reviewRes.distribution || {});
      setUserReview(reviewRes.userReview || null);

      setRecipe((prev) => ({
        ...prev,
        avgRating: res.avgRating,
        ratingCount: res.ratingCount,
      }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const res = await reviewService.deleteReview(reviewId);
      toast.success(res.message);
      // Reload reviews
      const reviewRes = await reviewService.getRecipeReviews(recipe._id);
      setReviews(reviewRes.reviews || []);
      setReviewDistribution(reviewRes.distribution || {});
      setUserReview(null);

      setRecipe((prev) => ({
        ...prev,
        avgRating: res.avgRating,
        ratingCount: res.ratingCount,
      }));
    } catch (err) {
      toast.error('Failed to delete review.');
    }
  };

  const handleDeleteRecipe = async () => {
    try {
      await recipeService.deleteRecipe(recipe._id);
      toast.success('Recipe deleted successfully.');
      navigate('/explore');
    } catch (err) {
      toast.error('Failed to delete recipe.');
    }
  };

  if (isLoading) return <RecipeDetailSkeleton />;
  if (error || !recipe) return <ErrorMessage message={error} onRetry={loadRecipeDetails} />;

  const isOwner = user && recipe.authorId && (user._id === recipe.authorId._id || user._id === recipe.authorId);
  const author = recipe.authorId || {};
  const scaleFactor = desiredServings / (recipe.servings || 1);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-stone-500">
        <Link to="/" className="hover:text-stone-900 transition">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/explore?cuisine=${recipe.cuisine}`} className="hover:text-stone-900 transition">
          {recipe.cuisine}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 truncate max-w-xs">{recipe.title}</span>
      </nav>

      {/* Header Section: Title, Badges, and Action Bar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-100 text-primary-900">
            {recipe.cuisine}
          </span>
          {recipe.diet && recipe.diet !== 'None' && (
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-700 text-white">
              {recipe.diet}
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-stone-100 text-stone-700">
            {recipe.difficulty}
          </span>
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-stone-900 leading-tight">
          {recipe.title}
        </h1>

        <p className="text-base text-stone-600 leading-relaxed max-w-3xl">
          {recipe.description}
        </p>

        {/* Action bar (Likes, Save, Share, Edit, Delete) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-200/80">
          {/* Author Badge */}
          <div className="flex items-center gap-3">
            <Link to={`/users/${author._id}`} className="flex items-center gap-2.5 group">
              <img
                src={
                  author.avatarUrl ||
                  `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(
                    author.name || 'Cook'
                  )}`
                }
                alt={author.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-stone-200 group-hover:border-primary-600 transition"
              />
              <div>
                <p className="text-xs font-bold text-stone-900 group-hover:text-primary-700 transition">
                  {author.name || 'Community Cook'}
                </p>
                <p className="text-[11px] text-stone-400">
                  {author.followersCount || 0} followers
                </p>
              </div>
            </Link>

            {!isOwner && (
              <FollowButton
                targetUserId={author._id}
                initialIsFollowing={recipe.isFollowingAuthor}
                size="sm"
              />
            )}
          </div>

          {/* Interactive buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                isLiked
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <button
              onClick={() => setIsSaveModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition"
            >
              <Bookmark className="w-4 h-4 text-primary-700" />
              <span>Save</span>
            </button>

            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 transition"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            {isOwner && (
              <div className="flex items-center gap-2 pl-2 border-l border-stone-200">
                <Link
                  to={`/recipes/${recipe._id}/edit`}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-800 transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>

                <button
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Delete Recipe"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hero Cover Image */}
      <div className="relative aspect-[16/9] sm:aspect-[21/9] rounded-3xl overflow-hidden bg-stone-100 shadow-lg border border-stone-200">
        <img
          src={getOptimizedImageUrl(recipe.coverUrl, { width: 1400, height: 600 })}
          alt={recipe.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {/* Quick Recipe Metrics Pill */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-2xl text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-300" />
              <span>{recipe.cookTime} mins total</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-300" />
              <span>{recipe.servings} base servings</span>
            </div>
          </div>

          <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2">
            <RatingStars rating={recipe.avgRating || 0} size="w-4 h-4" />
            <span className="text-xs font-bold">
              {recipe.avgRating ? recipe.avgRating.toFixed(1) : 'New'} ({recipe.ratingCount || 0} reviews)
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: Ingredients (Left) and Cooking Steps (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Ingredients with Interactive Servings Scaler */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-6 sticky top-28">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h2 className="font-display font-bold text-xl text-stone-900">
                Ingredients
              </h2>

              {/* Servings Adjuster */}
              <div className="flex items-center gap-2 bg-stone-100 px-3 py-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => handleServingsChange(-1)}
                  disabled={desiredServings <= 1}
                  className="p-1 rounded-lg hover:bg-white text-stone-600 disabled:opacity-30 transition"
                  title="Decrease servings"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold text-stone-900 w-12 text-center">
                  {desiredServings} serv.
                </span>
                <button
                  type="button"
                  onClick={() => handleServingsChange(1)}
                  className="p-1 rounded-lg hover:bg-white text-stone-600 transition"
                  title="Increase servings"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Ingredient Items Checkbox List */}
            <div className="space-y-3">
              {recipe.ingredients.map((ing, idx) => {
                const rawQty = typeof ing.qty === 'number' ? ing.qty : parseFloat(ing.qty);
                const scaledQty = isNaN(rawQty)
                  ? ing.qty
                  : Math.round(rawQty * scaleFactor * 100) / 100;

                const isChecked = checkedIngredients[idx];

                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-2xl cursor-pointer transition select-none ${
                      isChecked
                        ? 'bg-stone-100/60 line-through text-stone-400'
                        : 'bg-stone-50 hover:bg-emerald-50/50 text-stone-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(isChecked)}
                      onChange={() => toggleIngredientCheck(idx)}
                      className="mt-0.5 w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-stone-300"
                    />
                    <div className="text-xs flex-1">
                      <span className="font-bold text-stone-900 mr-1.5">
                        {scaledQty !== null && scaledQty !== undefined ? `${scaledQty} ` : ''}
                        {ing.unit}
                      </span>
                      <span>{ing.name}</span>
                      {ing.notes && (
                        <span className="text-[11px] text-stone-400 block mt-0.5 italic">
                          ({ing.notes})
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Add to Smart Shopping List Button */}
            <button
              onClick={handleAddToShoppingList}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-white font-bold text-xs shadow-sm transition hover:shadow"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Smart Shopping List</span>
            </button>
          </div>
        </div>

        {/* Right Column: Step-by-Step Cooking Instructions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-8">
            <h2 className="font-display font-bold text-2xl text-stone-900 border-b border-stone-100 pb-4">
              Step-by-Step Preparation
            </h2>

            <div className="space-y-8">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4 sm:gap-6 items-start group">
                  {/* Step Number Circle */}
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-900 font-bold flex items-center justify-center text-sm flex-shrink-0 group-hover:bg-primary-700 group-hover:text-white transition">
                    {step.order || idx + 1}
                  </div>

                  {/* Step Text & Optional Photo */}
                  <div className="flex-1 space-y-3 pt-1">
                    <p className="text-sm text-stone-800 leading-relaxed">
                      {step.text}
                    </p>

                    {step.imageUrl && (
                      <div className="rounded-2xl overflow-hidden border border-stone-200 max-w-md aspect-[16/10]">
                        <img
                          src={getOptimizedImageUrl(step.imageUrl, { width: 600, height: 375 })}
                          alt={`Step ${step.order}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Tags footer */}
            {recipe.tags && recipe.tags.length > 0 && (
              <div className="pt-6 border-t border-stone-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                  Tags:
                </span>
                {recipe.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/explore?search=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 hover:bg-primary-100 hover:text-primary-800 transition"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ratings & Reviews Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-8">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100">
          <div>
            <h2 className="font-display font-bold text-2xl text-stone-900">
              Cook Reviews & Ratings
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              See feedback from home cooks who made this dish.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-display font-bold text-stone-900">
              {recipe.avgRating ? recipe.avgRating.toFixed(1) : '0.0'}
            </span>
            <div>
              <RatingStars rating={recipe.avgRating || 0} size="w-4 h-4" />
              <p className="text-[11px] text-stone-400 mt-0.5">
                {reviews.length} total {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>
        </div>

        {/* Rating Breakdown Bars */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-stone-50 p-4 rounded-2xl">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = reviewDistribution[stars] || 0;
            const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;

            return (
              <div key={stars} className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-stone-600 w-8">{stars} ★</span>
                <div className="flex-1 bg-stone-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-stone-400 w-6 text-right font-medium">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Write / Edit Review Form */}
        {isAuthenticated ? (
          <div>
            {userReview && !isEditingReview ? (
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-950">You've reviewed this dish!</p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Your rating: {userReview.rating} ★ — "{userReview.comment}"
                  </p>
                </div>
                <button
                  onClick={() => setIsEditingReview(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold border border-emerald-300 hover:bg-emerald-100 transition shadow-xs"
                >
                  Edit Review
                </button>
              </div>
            ) : (
              <ReviewForm
                initialReview={userReview}
                onSubmit={handleReviewSubmit}
                isSubmitting={isSubmittingReview}
                onCancel={userReview ? () => setIsEditingReview(false) : null}
              />
            )}
          </div>
        ) : (
          <div className="p-5 bg-stone-50 rounded-2xl text-center border border-stone-200/80">
            <p className="text-xs text-stone-600 mb-2">Have you cooked this recipe? Share your thoughts with the community!</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 transition shadow-xs"
            >
              Log in to Leave a Review
            </Link>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4 pt-4">
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-stone-400 text-xs">
              No reviews yet. Be the first to try this recipe and share your feedback!
            </div>
          ) : (
            reviews.map((rev) => (
              <ReviewCard
                key={rev._id}
                review={rev}
                onDelete={handleDeleteReview}
                onEdit={() => setIsEditingReview(true)}
              />
            ))
          )}
        </div>
      </section>

      {/* Save Modal */}
      <SaveToCollectionModal
        isOpen={isSaveModalOpen}
        recipe={recipe}
        onClose={() => setIsSaveModalOpen(false)}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        recipe={recipe}
        onClose={() => setIsShareModalOpen(false)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Recipe"
        message={`Are you sure you want to permanently delete "${recipe.title}"? This action cannot be undone.`}
        confirmLabel="Delete Recipe"
        onConfirm={handleDeleteRecipe}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};
