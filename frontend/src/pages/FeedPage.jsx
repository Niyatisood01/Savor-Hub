import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recipeService } from '../services/recipeService.js';
import { RecipeGrid } from '../components/recipe/RecipeGrid.jsx';
import { SaveToCollectionModal } from '../components/recipe/SaveToCollectionModal.jsx';
import { ShareModal } from '../components/recipe/ShareModal.jsx';
import { Sparkles, Users, RefreshCw, Loader2, Compass } from 'lucide-react';

export const FeedPage = () => {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [isFollowingAnyone, setIsFollowingAnyone] = useState(true);

  const [activeSaveRecipe, setActiveSaveRecipe] = useState(null);
  const [activeShareRecipe, setActiveShareRecipe] = useState(null);

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async (cursor = null) => {
    if (cursor) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const res = await recipeService.getFeed(cursor);
      if (cursor) {
        setRecipes((prev) => [...prev, ...(res.recipes || [])]);
      } else {
        setRecipes(res.recipes || []);
      }
      setNextCursor(res.nextCursor || null);
      setHasMore(Boolean(res.hasMore));
      setIsFollowingAnyone(res.isFollowingAnyone !== false);
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Personalized Timeline</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
          Your Cook Feed
        </h1>
        <p className="text-xs text-stone-500 mt-0.5">
          Fresh recipes and cooking updates from the creators and chefs you follow.
        </p>
      </div>

      {!isFollowingAnyone && !isLoading ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-lg mx-auto my-8">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-600">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="font-display font-bold text-xl text-stone-900 mb-2">
            You're not following any cooks yet
          </h3>
          <p className="text-xs text-stone-500 mb-6 leading-relaxed">
            Follow fellow foodies, home chefs, and pastry bakers to get their latest creations delivered right here to your personal feed!
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-700 hover:bg-primary-800 text-white font-bold text-xs rounded-2xl shadow-sm transition"
          >
            <Compass className="w-4 h-4" /> Explore Recipes & Find Cooks
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <RecipeGrid
            recipes={recipes}
            isLoading={isLoading}
            onSaveToCollection={setActiveSaveRecipe}
            onShare={setActiveShareRecipe}
            emptyTitle="Your feed is up to date"
            emptyMessage="The cooks you follow haven't posted any new recipes recently. Check back soon or explore more creators!"
          />

          {hasMore && !isLoading && (
            <div className="text-center pt-4">
              <button
                onClick={() => loadFeed(nextCursor)}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-white border border-stone-300 hover:border-primary-600 text-stone-800 hover:text-primary-800 text-sm font-bold shadow-sm transition hover:shadow-md disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-primary-700" />
                    <span>Loading more recipes...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Load More Feed Posts</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Save Modal */}
      <SaveToCollectionModal
        isOpen={Boolean(activeSaveRecipe)}
        recipe={activeSaveRecipe}
        onClose={() => setActiveSaveRecipe(null)}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={Boolean(activeShareRecipe)}
        recipe={activeShareRecipe}
        onClose={() => setActiveShareRecipe(null)}
      />
    </div>
  );
};
