import React, { useState, useEffect } from 'react';
import { RatingStars } from '../common/RatingStars.jsx';
import { Loader2, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export const ReviewForm = ({
  initialReview = null,
  onSubmit,
  isSubmitting = false,
  onCancel = null,
}) => {
  const [rating, setRating] = useState(initialReview?.rating || 5);
  const [comment, setComment] = useState(initialReview?.comment || '');
  const toast = useToast();

  useEffect(() => {
    if (initialReview) {
      setRating(initialReview.rating);
      setComment(initialReview.comment);
    }
  }, [initialReview]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) {
      toast.error('Please select a star rating.');
      return;
    }
    if (!comment.trim()) {
      toast.error('Please enter a written review.');
      return;
    }

    onSubmit({
      rating,
      comment: comment.trim(),
    });

    if (!initialReview) {
      setComment('');
      setRating(5);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-stone-50 rounded-2xl p-5 border border-stone-200/80 space-y-4">
      <h3 className="font-bold text-sm text-stone-900">
        {initialReview ? 'Edit Your Review' : 'Rate & Review This Dish'}
      </h3>

      {/* Star Selector */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-stone-600">Your Rating:</span>
        <RatingStars
          rating={rating}
          interactive={true}
          onChange={setRating}
          size="w-6 h-6"
        />
        <span className="text-xs font-bold text-amber-700">{rating} out of 5</span>
      </div>

      {/* Written Comment */}
      <textarea
        required
        rows={3}
        maxLength={1000}
        placeholder="How did it turn out? Any tips on seasoning, cook times, or ingredient swaps?"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-primary-600/30 leading-relaxed"
      />

      {/* Submit / Cancel Buttons */}
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-200 transition"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Submitting...
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              {initialReview ? 'Update Review' : 'Submit Review'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};
