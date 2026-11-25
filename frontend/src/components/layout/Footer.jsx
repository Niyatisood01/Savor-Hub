import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass, Bookmark, ShoppingBag, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2">
                  <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v7a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5z" />
                  <path d="M12 14v4" />
                </svg>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-white">
                Savor<span className="text-terracotta">Hub</span>
              </span>
            </Link>
            <p className="text-sm text-stone-400 leading-relaxed">
              A collaborative culinary space where home cooks, chefs, and foodies share verified recipes, scale ingredients, and build collections.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Explore Recipes
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore?cuisine=Italian" className="hover:text-white transition">
                  Italian Classics
                </Link>
              </li>
              <li>
                <Link to="/explore?cuisine=Asian" className="hover:text-white transition">
                  Asian Specialties
                </Link>
              </li>
              <li>
                <Link to="/explore?cuisine=Mexican" className="hover:text-white transition">
                  Authentic Mexican
                </Link>
              </li>
              <li>
                <Link to="/explore?cuisine=Mediterranean" className="hover:text-white transition">
                  Mediterranean Diet
                </Link>
              </li>
              <li>
                <Link to="/explore?cuisine=Indian" className="hover:text-white transition">
                  Aromatic Indian
                </Link>
              </li>
            </ul>
          </div>

          {/* Diets & Features */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Features
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore?diet=Vegetarian" className="hover:text-white transition">
                  Vegetarian Recipes
                </Link>
              </li>
              <li>
                <Link to="/explore?diet=Vegan" className="hover:text-white transition">
                  Vegan & Plant-Based
                </Link>
              </li>
              <li>
                <Link to="/explore?diet=Keto" className="hover:text-white transition">
                  Keto & Low Carb
                </Link>
              </li>
              <li>
                <Link to="/shopping-list" className="hover:text-white transition">
                  Smart Shopping List
                </Link>
              </li>
              <li>
                <Link to="/recipes/create" className="hover:text-white transition">
                  Publish Your Recipe
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Details */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Academic Project
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed mb-3">
              Full-Stack College Engineering Capstone built with React 18, Vite, Node.js, Express, MongoDB Atlas, and Cloudinary signed uploads.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-950/50 p-2.5 rounded-xl border border-emerald-800/50">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>Tested & Live Evaluation Ready</span>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <p>© {new Date().getFullYear()} SavorHub Food Community Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-terracotta fill-terracotta" /> for food lovers everywhere.
          </p>
        </div>
      </div>
    </footer>
  );
};
