import React, { useState, useEffect } from 'react';
import { collectionService } from '../services/collectionService.js';
import { CollectionCard } from '../components/collection/CollectionCard.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Bookmark, Plus, FolderPlus, Loader2, X } from 'lucide-react';

export const CollectionsPage = () => {
  const [collections, setCollections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const toast = useToast();

  useEffect(() => {
    loadCollections();
  }, []);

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

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsCreating(true);
    try {
      const res = await collectionService.createCollection({
        name: name.trim(),
        description: description.trim(),
        isPrivate,
      });

      setCollections([res.collection, ...collections]);
      toast.success(`Collection "${res.collection.name}" created!`);
      setName('');
      setDescription('');
      setIsPrivate(false);
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create collection.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;

    try {
      await collectionService.deleteCollection(deleteTargetId);
      setCollections((prev) => prev.filter((c) => c._id !== deleteTargetId));
      toast.success('Collection deleted.');
      setDeleteTargetId(null);
    } catch (err) {
      toast.error('Failed to delete collection.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-700 mb-1">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Personal Cookbooks</span>
          </div>
          <h1 className="font-display font-bold text-3xl text-stone-900">
            My Collections
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Organize recipes into custom themed folders for weeknight dinners, holidays, and desserts.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-700 hover:bg-primary-800 text-white rounded-2xl text-xs font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Collection</span>
        </button>
      </div>

      {/* Collections Grid */}
      {isLoading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-700 mx-auto" />
          <p className="text-xs text-stone-400 mt-2">Loading your collections...</p>
        </div>
      ) : collections.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center max-w-md mx-auto my-12">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-700">
            <FolderPlus className="w-8 h-8" />
          </div>
          <h3 className="font-display font-bold text-lg text-stone-900 mb-1">
            No Collections Yet
          </h3>
          <p className="text-xs text-stone-500 mb-6">
            Create your first cookbook folder to bookmark and group your favorite recipes.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-primary-700 text-white rounded-xl text-xs font-bold hover:bg-primary-800 transition"
          >
            Create First Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <CollectionCard
              key={col._id}
              collection={col}
              onDelete={(id) => setDeleteTargetId(id)}
            />
          ))}
        </div>
      )}

      {/* Create Collection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-4">
              <h3 className="font-bold text-stone-900 text-base">Create New Collection</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-700 mb-1.5">
                  Collection Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="e.g. Summer Grill Favorites"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-700 mb-1.5">
                  Description (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  placeholder="What kinds of dishes go in here?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-600/30"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-700 pt-1">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                <span>Make this collection private (only visible to you)</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !name.trim()}
                  className="px-5 py-2 bg-primary-700 hover:bg-primary-800 text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Creating...
                    </>
                  ) : (
                    'Create Collection'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title="Delete Collection"
        message="Are you sure you want to delete this collection? Recipes inside will not be deleted."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
