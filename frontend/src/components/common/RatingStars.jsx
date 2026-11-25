import React from 'react';
import { Star } from 'lucide-react';

export const RatingStars = ({
  rating = 0,
  max = 5,
  size = 'w-4 h-4',
  interactive = false,
  onChange = null,
  showNumber = false,
  ratingCount = null,
}) => {
  const rounded = Math.round(rating * 10) / 10;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, idx) => {
          const starValue = idx + 1;
          const isFilled = starValue <= Math.round(rating);

          return (
            <button
              key={idx}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(starValue)}
              className={`${
                interactive
                  ? 'cursor-pointer hover:scale-110 transition p-0.5'
                  : 'cursor-default pointer-events-none'
              }`}
              aria-label={`${starValue} stars`}
            >
              <Star
                className={`${size} ${
                  isFilled
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-stone-200 text-stone-300'
                }`}
              />
            </button>
          );
        })}
      </div>

      {showNumber && (
        <span className="font-semibold text-stone-800 text-sm">
          {rounded > 0 ? rounded.toFixed(1) : 'New'}
        </span>
      )}

      {ratingCount !== null && (
        <span className="text-xs text-stone-500">
          ({ratingCount})
        </span>
      )}
    </div>
  );
};
