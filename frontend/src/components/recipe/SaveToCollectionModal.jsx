import React, { useState, useEffect } from 'react';
import { collectionService } from '../../services/collectionService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { X, Plus, Bookmark, Check, FolderPlus, Loader2 } from 'lucide-react';

export const SaveToCollectionModal = ({ isOpen, recipe, onClose }) => {
  const [collections, setCollections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      loadCollections();
    }
  }, [isOpen]);

  const loadCollections = async () => {
    setIsLoading(true);
    try {
      const res = await collectionService.getCollections();
      setCollections(res.collections || []);
    } catch (err) {
      toast.error('Failed to load collections.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToExisting = async (collectionId) => {
    setIsSubmitting(true);
    try {
      await collectionService.addRecipeToCollection(collectionId, recipe._id);
      toast.success(`Saved "${recipe.title}" to collection!`);
      onClose();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to add recipe to collection.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAndSave = async (e) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;

    setIsSubmitting(true);
    try {
      const createRes = await collectionService.createCollection({
        name: newCollectionName.trim(),
      });
      const newCollection = createRes.collection;

      await collectionService.addRecipeToCollection(newCollection._id, recipe._id);
      toast.success(`Created collection "${newCollection.name}" and saved recipe!`);
      setNewCollectionName('');
      setShowCreateForm(false);
      onClose();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create collection.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !recipe) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center text-primary-800">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base">Save Recipe</h3>
              <p className="text-xs text-stone-500 truncate max-w-[240px]">{recipe.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="py-10 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary-700 mx-auto" />
            <p className="text-xs text-stone-400 mt-2">Loading collections...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {collections.length === 0 && !showCreateForm ? (
                <div className="text-center py-6 text-stone-400 text-xs">
                  You don't have any collections yet. Create your first one below!
                </div>
              ) : (
                collections.map((col) => {
                  const alreadySaved = col.recipeIds?.some(
                    (r) => (r._id || r) === recipe._id
                  );

                  return (
                    <button
                      key={col._id}
                      disabled={alreadySaved || isSubmitting}
                      onClick={() => handleSaveToExisting(col._id)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl border transition text-left ${
                        alreadySaved
                          ? 'bg-stone-50 border-stone-200 text-stone-400 cursor-not-allowed'
                          : 'bg-white hover:bg-emerald-50/50 border-stone-200 hover:border-emerald-300 text-stone-800'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold truncate">{col.name}</p>
                        <p className="text-[11px] text-stone-400">
                          {col.recipeIds?.length || 0} recipes
                        </p>
                      </div>

                      {alreadySaved ? (
                        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3" /> Saved
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-primary-700">Save here</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Create New Collection Inline */}
            {showCreateForm ? (
              <form onSubmit={handleCreateAndSave} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <label className="block text-xs font-bold uppercase text-stone-600">
                  New Collection Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="e.g. Sunday Brunch, Quick Pasta..."
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                  autoFocus
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-200 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !newCollectionName.trim()}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-primary-700 hover:bg-primary-800 text-white shadow-sm transition disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Create & Save'}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-dashed border-stone-300 hover:border-primary-600 text-stone-600 hover:text-primary-700 text-xs font-bold transition"
              >
                <FolderPlus className="w-4 h-4" /> Create New Collection
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
