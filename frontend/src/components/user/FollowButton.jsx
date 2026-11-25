import React, { useState } from 'react';
import { UserPlus, UserCheck, Loader2 } from 'lucide-react';
import { userService } from '../../services/userService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useNavigate } from 'react-router-dom';

export const FollowButton = ({
  targetUserId,
  initialIsFollowing = false,
  onFollowChange = null,
  size = 'md',
}) => {
  const { user, isAuthenticated } = useAuth();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  // Can't follow yourself
  if (user && user._id === targetUserId) {
    return null;
  }

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please log in to follow other cooks.');
      navigate('/login');
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    try {
      if (isFollowing) {
        const res = await userService.unfollowUser(targetUserId);
        setIsFollowing(false);
        if (onFollowChange) onFollowChange(false, res.followersCount);
        toast.info(res.message);
      } else {
        const res = await userService.followUser(targetUserId);
        setIsFollowing(true);
        if (onFollowChange) onFollowChange(true, res.followersCount);
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update follow status.');
    } finally {
      setIsLoading(false);
    }
  };

  const isSmall = size === 'sm';

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`inline-flex items-center gap-1.5 rounded-xl font-bold transition shadow-xs disabled:opacity-50 ${
        isSmall ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
      } ${
        isFollowing
          ? 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200'
          : 'bg-primary-700 hover:bg-primary-800 text-white'
      }`}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isFollowing ? (
        <>
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Following</span>
        </>
      ) : (
        <>
          <UserPlus className="w-3.5 h-3.5" />
          <span>Follow Cook</span>
        </>
      )}
    </button>
  );
};
