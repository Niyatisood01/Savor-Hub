import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userService } from '../services/userService.js';
import { collectionService } from '../services/collectionService.js';
import { RecipeGrid } from '../components/recipe/RecipeGrid.jsx';
import { CollectionCard } from '../components/collection/CollectionCard.jsx';
import { FollowButton } from '../components/user/FollowButton.jsx';
import { RecipeDetailSkeleton } from '../components/common/LoadingSkeleton.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Edit, Users, BookOpen, Bookmark } from 'lucide-react';

export const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [activeTab, setActiveTab] = useState('recipes'); // 'recipes' or 'collections'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const targetId = id || currentUser?._id;

  useEffect(() => {
    if (targetId) {
      loadProfile();
    }
  }, [targetId]);

  const loadProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await userService.getUserProfile(targetId);
      setProfileUser(res.user);
      setRecipes(res.recipes || []);

      // If viewing self, load collections
      if (currentUser && currentUser._id === targetId) {
        const colRes = await collectionService.getCollections();
        setCollections(colRes.collections || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <RecipeDetailSkeleton />;
  if (error || !profileUser) return <ErrorMessage message={error} onRetry={loadProfile} />;

  const isSelf = currentUser && currentUser._id === targetId;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/80 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
        <img
          src={
            profileUser.avatarUrl ||
            `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(
              profileUser.name || 'Cook'
            )}`
          }
          alt={profileUser.name}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-stone-100 shadow-md flex-shrink-0"
        />

        <div className="flex-1 text-center md:text-left space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
                {profileUser.name}
              </h1>
              <p className="text-xs text-stone-400 mt-0.5">{profileUser.email}</p>
            </div>

            <div className="flex items-center gap-2">
              {isSelf ? (
                <Link
                  to="/profile/edit"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-800 transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </Link>
              ) : (
                <FollowButton
                  targetUserId={profileUser._id}
                  initialIsFollowing={profileUser.isFollowing}
                  onFollowChange={(isFollowing, count) => {
                    setProfileUser((prev) => ({
                      ...prev,
                      followersCount: count,
                      isFollowing,
                    }));
                  }}
                />
              )}
            </div>
          </div>

          {profileUser.bio && (
            <p className="text-xs text-stone-600 leading-relaxed max-w-xl">
              {profileUser.bio}
            </p>
          )}

          {/* Stats Bar */}
          <div className="flex items-center justify-center md:justify-start gap-6 pt-2 border-t border-stone-100 text-xs">
            <div>
              <span className="font-bold text-stone-900 text-sm">
                {recipes.length}
              </span>{' '}
              <span className="text-stone-500">Recipes</span>
            </div>
            <div>
              <span className="font-bold text-stone-900 text-sm">
                {profileUser.followersCount || 0}
              </span>{' '}
              <span className="text-stone-500">Followers</span>
            </div>
            <div>
              <span className="font-bold text-stone-900 text-sm">
                {profileUser.followingCount || 0}
              </span>{' '}
              <span className="text-stone-500">Following</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-stone-200 flex items-center gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('recipes')}
          className={`flex items-center gap-2 pb-3.5 border-b-2 transition ${
            activeTab === 'recipes'
              ? 'border-primary-700 text-primary-900'
              : 'border-transparent text-stone-400 hover:text-stone-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Published Recipes ({recipes.length})</span>
        </button>

        {isSelf && (
          <button
            onClick={() => setActiveTab('collections')}
            className={`flex items-center gap-2 pb-3.5 border-b-2 transition ${
              activeTab === 'collections'
                ? 'border-primary-700 text-primary-900'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Collections ({collections.length})</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'recipes' ? (
        <RecipeGrid
          recipes={recipes}
          emptyTitle="No published recipes yet"
          emptyMessage={
            isSelf
              ? 'You have not shared any recipes yet. Click "Share Recipe" to publish your first one!'
              : 'This cook has not published any recipes yet.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <CollectionCard key={col._id} collection={col} />
          ))}
        </div>
      )}
    </div>
  );
};
