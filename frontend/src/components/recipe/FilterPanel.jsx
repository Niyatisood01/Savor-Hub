import React from 'react';
import { Filter, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

const CUISINES = ['All', 'Italian', 'Mexican', 'Asian', 'Indian', 'Mediterranean', 'American', 'French'];
const DIETS = ['All', 'Vegetarian', 'Vegan', 'Keto', 'Gluten-Free', 'Dairy-Free'];
const TIME_OPTIONS = [
  { label: 'Any Time', value: '' },
  { label: '≤ 20 mins', value: '20' },
  { label: '≤ 30 mins', value: '30' },
  { label: '≤ 45 mins', value: '45' },
  { label: '≤ 60 mins', value: '60' },
];
const DIFFICULTIES = ['All', 'easy', 'medium', 'hard'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Most Popular', value: 'popular' },
];

export const FilterPanel = ({
  filters,
  onChange,
  onReset,
  isOpen = false,
  onToggle = null,
}) => {
  const activeCount = [
    filters.cuisine && filters.cuisine !== 'All',
    filters.diet && filters.diet !== 'All',
    filters.maxTime,
    filters.difficulty && filters.difficulty !== 'All',
  ].filter(Boolean).length;

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-100">
        <div className="flex items-center gap-2 font-bold text-stone-900 text-sm">
          <SlidersHorizontal className="w-4 h-4 text-primary-700" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary-100 text-primary-800 text-xs flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </div>

        {activeCount > 0 && (
          <button
            onClick={onReset}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition"
          >
            <X className="w-3.5 h-3.5" />
            Clear All
          </button>
        )}
      </div>

      {/* Sort By Dropdown */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" /> Sort Recipes
        </label>
        <select
          value={filters.sortBy || 'newest'}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
          className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Cuisine Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
          Cuisine
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CUISINES.map((c) => {
            const isSelected = (filters.cuisine || 'All') === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ ...filters, cuisine: c === 'All' ? '' : c })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-primary-700 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dietary Preference Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
          Dietary Preference
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DIETS.map((d) => {
            const isSelected = (filters.diet || 'All') === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onChange({ ...filters, diet: d === 'All' ? '' : d })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Maximum Cook Time Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
          Cook Time
        </label>
        <div className="flex flex-wrap gap-1.5">
          {TIME_OPTIONS.map((t) => {
            const isSelected = (filters.maxTime || '') === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => onChange({ ...filters, maxTime: t.value })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
          Difficulty
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {DIFFICULTIES.map((diff) => {
            const isSelected = (filters.difficulty || 'All') === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => onChange({ ...filters, difficulty: diff === 'All' ? '' : diff })}
                className={`py-1.5 rounded-xl text-xs font-semibold capitalize text-center transition ${
                  isSelected
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {diff}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
