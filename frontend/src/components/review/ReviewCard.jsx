import React, { useState } from 'react';
import { ThumbsUp, Trash2, Edit3, Check } from 'lucide-react';
import { RatingStars } from '../common/RatingStars.jsx';
import { reviewService } from '../../services/reviewService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export const ReviewCard = ({
  review,
  onDelete = null,
  onEdit = null,
}) => {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount || 0);
  const [isHelpfulVoted, setIsHelpfulVoted] = useState(review.isHelpfulVoted || false);
  const [isVoting, setIsVoting] = useState(false);

  const handleHelpfulClick = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in to vote on reviews.');
      return;
    }

    if (isVoting) return;
    setIsVoting(true);

    try {
      const res = await reviewService.voteHelpful(review._id);
      setHelpfulCount(res.helpfulCount);
      setIsHelpfulVoted(res.isHelpfulVoted);
    } catch (err) {
      toast.error('Unable to register vote.');
    } finally {
      setIsVoting(false);
    }
  };

  const reviewer = review.userId || {};
  const reviewerName = reviewer.name || 'Anonymous Cook';
  const reviewerAvatar =
    reviewer.avatarUrl ||
    `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(reviewerName)}`;

  const isAuthor =
    user && (reviewer._id === user._id || review.isAuthor);

  const formattedDate = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <div className="p-5 bg-white rounded-2xl border border-stone-200/80 shadow-xs space-y-3">
      {/* Top Bar: Reviewer & Rating */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={reviewerAvatar}
            alt={reviewerName}
            className="w-10 h-10 rounded-full object-cover border border-stone-200"
          />
          <div>
            <h4 className="text-sm font-bold text-stone-900 leading-tight">
              {reviewerName}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
              <span className="text-xs text-stone-400">• {formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Author Actions */}
        {isAuthor && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                onClick={() => onEdit(review)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                title="Edit Review"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(review._id)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                title="Delete Review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Review Comment */}
      <p className="text-xs text-stone-700 leading-relaxed pl-13">
        {review.comment}
      </p>

      {/* Photos attached to review if any */}
      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-2 overflow-x-auto py-2 pl-13">
          {review.photos.map((p, idx) => (
            <img
              key={idx}
              src={p.url}
              alt="Review attachment"
              className="w-16 h-16 rounded-xl object-cover border border-stone-200"
            />
          ))}
        </div>
      )}

      {/* Helpful Vote Button */}
      <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
        <button
          onClick={handleHelpfulClick}
          disabled={isVoting}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
            isHelpfulVoted
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'border-stone-200 text-stone-600 hover:bg-stone-50'
          }`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${isHelpfulVoted ? 'fill-current' : ''}`} />
          <span>Helpful ({helpfulCount})</span>
        </button>
      </div>
    </div>
  );
};
