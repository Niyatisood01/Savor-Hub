import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recipeService } from '../services/recipeService.js';
import { RecipeGrid } from '../components/recipe/RecipeGrid.jsx';
import { SearchBar } from '../components/recipe/SearchBar.jsx';
import { FilterPanel } from '../components/recipe/FilterPanel.jsx';
import { SaveToCollectionModal } from '../components/recipe/SaveToCollectionModal.jsx';
import { ShareModal } from '../components/recipe/ShareModal.jsx';
import { SlidersHorizontal, Loader2, RefreshCw } from 'lucide-react';

export const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [activeSaveRecipe, setActiveSaveRecipe] = useState(null);
  const [activeShareRecipe, setActiveShareRecipe] = useState(null);

  // Active filter state from URL params
  const filters = {
    search: searchParams.get('search') || '',
    cuisine: searchParams.get('cuisine') || '',
    diet: searchParams.get('diet') || '',
    maxTime: searchParams.get('maxTime') || '',
    difficulty: searchParams.get('difficulty') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
  };

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val && val !== 'All') {
        params.set(key, val);
      }
    });
    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const fetchRecipes = useCallback(
    async (cursor = null, isInitial = false) => {
      if (isInitial) setIsLoading(true);
      else setIsLoadingMore(true);

      try {
        const queryParams = {
          limit: 9,
          ...filters,
        };
        if (cursor) queryParams.cursor = cursor;

        const data = await recipeService.getRecipes(queryParams);

        if (cursor) {
          // Append unique recipes
          setRecipes((prev) => {
            const existingIds = new Set(prev.map((r) => r._id));
            const fresh = (data.recipes || []).filter((r) => !existingIds.has(r._id));
            return [...prev, ...fresh];
          });
        } else {
          setRecipes(data.recipes || []);
        }

        setNextCursor(data.nextCursor || null);
        setHasMore(Boolean(data.hasMore));
        if (data.totalCount !== undefined) {
          setTotalCount(data.totalCount);
        }
      } catch (err) {
        console.error('Failed to fetch recipes:', err);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [searchParams]
  );

  useEffect(() => {
    fetchRecipes(null, true);
  }, [fetchRecipes]);

  const handleLoadMore = () => {
    if (nextCursor && !isLoadingMore) {
      fetchRecipes(nextCursor, false);
    }
  };

  const handleSearchSubmit = (term) => {
    updateFilters({ ...filters, search: term });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
          Explore Recipes
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Discover {totalCount > 0 ? `${totalCount}+` : ''} authentic, kitchen-verified dishes from community cooks.
        </p>
      </div>

      {/* Search Bar & Mobile Filter Toggle */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <SearchBar
            initialValue={filters.search}
            onSearch={handleSearchSubmit}
            placeholder="Search by title, ingredients, or tags..."
          />
        </div>

        <button
          type="button"
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="lg:hidden flex items-center gap-2 px-4 py-3.5 bg-white border border-stone-200 rounded-2xl text-xs font-bold text-stone-700 shadow-sm"
        >
          <SlidersHorizontal className="w-4 h-4 text-primary-700" />
          <span>Filters</span>
        </button>
      </div>

      {/* Main Content Grid: Filter Sidebar + Recipe Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-1 sticky top-28">
          <FilterPanel
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
          />
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="lg:hidden col-span-1">
            <FilterPanel
              filters={filters}
              onChange={(f) => {
                updateFilters(f);
                setMobileFilterOpen(false);
              }}
              onReset={() => {
                resetFilters();
                setMobileFilterOpen(false);
              }}
            />
          </div>
        )}

        {/* Recipe Grid & Cursor Pagination */}
        <div className="lg:col-span-3 space-y-8">
          <RecipeGrid
            recipes={recipes}
            isLoading={isLoading}
            onSaveToCollection={setActiveSaveRecipe}
            onShare={setActiveShareRecipe}
            emptyTitle="No recipes match your criteria"
            emptyMessage="Try broadening your search term or clearing one of your dietary/cuisine filters."
          />

          {/* Load More Button (Cursor-based pagination) */}
          {hasMore && !isLoading && (
            <div className="text-center pt-4">
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-white border border-stone-300 hover:border-primary-600 text-stone-800 hover:text-primary-800 text-sm font-bold shadow-sm transition hover:shadow-md disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-primary-700" />
                    <span>Loading more delicious recipes...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Load More Recipes</span>
                  </>
                )}
              </button>
            </div>
          )}

          {!hasMore && recipes.length > 0 && !isLoading && (
            <p className="text-center text-xs text-stone-400 pt-6">
              You've reached the end of the recipe feed.
            </p>
          )}
        </div>
      </div>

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
