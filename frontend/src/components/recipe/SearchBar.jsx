import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

export const SearchBar = ({
  placeholder = 'Search by recipe title, ingredient, or tag (e.g. Pasta, Tacos, Vegan)...',
  initialValue = '',
  onSearch,
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchTerm.trim());
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    if (onSearch) {
      onSearch('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-12 pr-28 py-3.5 bg-white border border-stone-200 rounded-2xl shadow-sm text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600/30 focus:border-primary-600 transition"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-20 flex items-center pr-2 text-stone-400 hover:text-stone-600"
            aria-label="Clear search input"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute inset-y-1.5 right-1.5 px-5 bg-primary-700 hover:bg-primary-800 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          Search
        </button>
      </div>
    </form>
  );
};
