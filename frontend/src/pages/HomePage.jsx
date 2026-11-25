import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { recipeService } from '../services/recipeService.js';
import { RecipeGrid } from '../components/recipe/RecipeGrid.jsx';
import { SearchBar } from '../components/recipe/SearchBar.jsx';
import { SaveToCollectionModal } from '../components/recipe/SaveToCollectionModal.jsx';
import { ShareModal } from '../components/recipe/ShareModal.jsx';
import {
  Sparkles,
  Flame,
  ArrowRight,
  PlusCircle,
  Clock,
  Award,
  Users,
  Compass,
} from 'lucide-react';

const CUISINE_PILLS = [
  { name: 'Italian', icon: '🍕', desc: 'Handmade pasta & woodfired crusts' },
  { name: 'Asian', icon: '🍜', desc: 'Fragrant curries, noodles & stir-fries' },
  { name: 'Mexican', icon: '🌮', desc: 'Slow-braised birria & charred salsas' },
  { name: 'Indian', icon: '🍛', desc: 'Aromatic masalas & buttery breads' },
  { name: 'Mediterranean', icon: '🫒', desc: 'Sun-drenched olive oil & fresh herbs' },
  { name: 'French', icon: '🥐', desc: 'Buttery pastries & slow wine braises' },
];

const DIET_PILLS = [
  { name: 'Vegetarian', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { name: 'Vegan', color: 'bg-green-50 text-green-800 border-green-200' },
  { name: 'Keto', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  { name: 'Gluten-Free', color: 'bg-orange-50 text-orange-800 border-orange-200' },
];

export const HomePage = () => {
  const navigate = useNavigate();
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [recentRecipes, setRecentRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeSaveRecipe, setActiveSaveRecipe] = useState(null);
  const [activeShareRecipe, setActiveShareRecipe] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      setIsLoading(true);
      try {
        const [featuredRes, recentRes] = await Promise.all([
          recipeService.getRecipes({ sortBy: 'rating', limit: 3 }),
          recipeService.getRecipes({ sortBy: 'newest', limit: 6 }),
        ]);

        setFeaturedRecipes(featuredRes.recipes || []);
        setRecentRecipes(recentRes.recipes || []);
      } catch (err) {
        console.error('Failed to load home page recipes:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const handleSearch = (term) => {
    if (term) {
      navigate(`/explore?search=${encodeURIComponent(term)}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/60 to-[#FAF8F5] pt-12 sm:pt-20 pb-16 border-b border-stone-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and Search */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100/80 text-primary-900 border border-primary-200 text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-primary-700" />
                <span>The Community Platform for Real Home Cooks</span>
              </div>

              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-stone-900 leading-[1.15] tracking-tight">
                Cook with passion. <br />
                <span className="text-terracotta italic font-normal">Share with the world.</span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
                Explore thousands of kitchen-tested recipes, scale ingredients for any gathering, save personal collections, and connect with cooks who love good food.
              </p>

              {/* Hero Search */}
              <div className="pt-2 max-w-xl">
                <SearchBar
                  onSearch={handleSearch}
                  placeholder="What are you craving today? (e.g. Sourdough, Tacos, Paneer)..."
                />
                <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-stone-500 font-medium">
                  <span className="font-bold text-stone-700">Popular:</span>
                  <Link to="/explore?search=Pasta" className="hover:text-primary-700 underline underline-offset-2">Pasta</Link>
                  <span>•</span>
                  <Link to="/explore?cuisine=Mexican" className="hover:text-primary-700 underline underline-offset-2">Birria Tacos</Link>
                  <span>•</span>
                  <Link to="/explore?diet=Keto" className="hover:text-primary-700 underline underline-offset-2">Keto Salmon</Link>
                  <span>•</span>
                  <Link to="/explore?cuisine=Indian" className="hover:text-primary-700 underline underline-offset-2">Paneer Masala</Link>
                </div>
              </div>

              {/* Quick Trust Badges */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-stone-200/80 max-w-lg">
                <div>
                  <p className="text-xl font-bold text-stone-900">100%</p>
                  <p className="text-xs text-stone-500">Kitchen-Tested</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-stone-900">Dynamic</p>
                  <p className="text-xs text-stone-500">Serving Scaling</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-stone-900">Smart</p>
                  <p className="text-xs text-stone-500">Shopping Lists</p>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-stone-200">
                  <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
                    alt="Plated artisan cuisine"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Floating Recipe Badge Card */}
                  <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl border border-white">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                        Featured Favorite
                      </span>
                      <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
                        ★ 5.0 (24 reviews)
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-stone-900 truncate">
                      Authentic Neapolitan Margherita
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">By Chef Marco Rossi • 45 mins</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Browse by Cuisine */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
              Global Flavors
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 mt-1">
              Browse by Cuisine
            </h2>
          </div>
          <Link
            to="/explore"
            className="flex items-center gap-1.5 text-xs font-bold text-primary-700 hover:text-primary-800 transition"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CUISINE_PILLS.map((c) => (
            <Link
              key={c.name}
              to={`/explore?cuisine=${encodeURIComponent(c.name)}`}
              className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:shadow-md hover:border-primary-400 transition text-center group flex flex-col items-center justify-center"
            >
              <span className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                {c.icon}
              </span>
              <h3 className="text-sm font-bold text-stone-900 group-hover:text-primary-700 transition">
                {c.name}
              </h3>
              <p className="text-[10px] text-stone-400 mt-1 line-clamp-1">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured & Highest Rated Recipes */}
      {featuredRecipes.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-600">
                <Flame className="w-4 h-4" /> Community Favorites
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 mt-1">
                Highest Rated Dishes
              </h2>
            </div>
            <Link
              to="/explore?sortBy=rating"
              className="flex items-center gap-1.5 text-xs font-bold text-primary-700 hover:text-primary-800 transition"
            >
              <span>See Top Rated</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <RecipeGrid
            recipes={featuredRecipes}
            isLoading={isLoading}
            onSaveToCollection={setActiveSaveRecipe}
            onShare={setActiveShareRecipe}
          />
        </section>
      )}

      {/* 4. Dietary Preferences Spotlight */}
      <section className="bg-stone-100/70 py-14 border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              Personalized Nutrition
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 mt-1">
              Eat According to Your Lifestyle
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-2">
              Filter with one click to find delicious recipes tailored specifically to your dietary goals.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {DIET_PILLS.map((d) => (
              <Link
                key={d.name}
                to={`/explore?diet=${encodeURIComponent(d.name)}`}
                className={`p-5 rounded-2xl border ${d.color} font-bold text-sm text-center shadow-xs hover:shadow-md transition hover:-translate-y-0.5`}
              >
                {d.name} Recipes →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Recently Added Recipes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              Fresh from the Kitchen
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 mt-1">
              Recently Added Recipes
            </h2>
          </div>
          <Link
            to="/explore?sortBy=newest"
            className="flex items-center gap-1.5 text-xs font-bold text-primary-700 hover:text-primary-800 transition"
          >
            <span>Explore All ({recentRecipes.length}+)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <RecipeGrid
          recipes={recentRecipes}
          isLoading={isLoading}
          onSaveToCollection={setActiveSaveRecipe}
          onShare={setActiveShareRecipe}
        />
      </section>

      {/* 6. Community Share Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary-900 text-white p-8 sm:p-12 shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold">
              <PlusCircle className="w-3.5 h-3.5" /> Have a signature dish?
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
              Share Your Recipes with Passionate Foodies Worldwide
            </h2>
            <p className="text-sm text-emerald-100/90 leading-relaxed max-w-lg">
              Upload your photos with direct Cloudinary optimization, preserve your ingredient ratios, and build your culinary following today.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/recipes/create"
                className="px-6 py-3 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-white font-bold text-sm shadow-md transition"
              >
                Publish Your Recipe
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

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
