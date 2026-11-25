import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, UtensilsCrossed } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md w-full bg-white p-10 rounded-3xl border border-stone-200/80 shadow-lg space-y-5">
        <div className="w-20 h-20 bg-amber-50 text-terracotta rounded-3xl flex items-center justify-center mx-auto">
          <UtensilsCrossed className="w-10 h-10" />
        </div>

        <h1 className="font-display font-bold text-4xl text-stone-900">
          Recipe Not Found
        </h1>

        <p className="text-xs text-stone-500 leading-relaxed">
          The dish, cook, or page you were looking for seems to have disappeared from the kitchen stove.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl transition shadow-xs"
          >
            <Home className="w-4 h-4" /> Go to Home
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-700 hover:bg-primary-800 text-white font-bold text-xs rounded-xl transition shadow-xs"
          >
            <Compass className="w-4 h-4" /> Browse Recipes
          </Link>
        </div>
      </div>
    </div>
  );
};
