import React, { useState } from 'react';
import { X, Copy, Check, Share2, Mail, MessageCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export const ShareModal = ({ isOpen, recipe, onClose }) => {
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  if (!isOpen || !recipe) return null;

  const shareUrl = window.location.origin + `/recipes/${recipe.slug || recipe._id}`;
  const shareText = `Check out this recipe for "${recipe.title}" on SavorHub!`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Failed to copy link.');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: recipe.title,
          text: recipe.description,
          url: shareUrl,
        });
      } catch (e) {
        // user cancelled or share failed
      }
    }
  };

  const shareWhatsApp = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    shareText + ' ' + shareUrl
  )}`;
  const shareTwitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;
  const shareMail = `mailto:?subject=${encodeURIComponent(
    recipe.title + ' on SavorHub'
  )}&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-terracotta/10 flex items-center justify-center text-terracotta">
              <Share2 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-stone-900 text-base">Share Recipe</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recipe mini-preview */}
        <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-2xl mb-5 border border-stone-100">
          <img
            src={recipe.coverUrl}
            alt={recipe.title}
            className="w-12 h-12 rounded-xl object-cover"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-xs text-stone-900 truncate">{recipe.title}</h4>
            <p className="text-[11px] text-stone-500 truncate">{recipe.cuisine} • {recipe.cookTime} mins</p>
          </div>
        </div>

        {/* Copy Link Input */}
        <div className="relative flex items-center mb-5">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="w-full pl-3 pr-24 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 select-all focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className={`absolute right-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-900 hover:bg-stone-800 text-white'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        {/* Social Share Links */}
        <div className="grid grid-cols-3 gap-2">
          <a
            href={shareWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 transition text-xs font-semibold"
          >
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            <span>WhatsApp</span>
          </a>

          <a
            href={shareTwitter}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-sky-50 hover:bg-sky-100/80 text-sky-800 transition text-xs font-semibold"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>Twitter / X</span>
          </a>

          <a
            href={shareMail}
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-amber-50 hover:bg-amber-100/80 text-amber-800 transition text-xs font-semibold"
          >
            <Mail className="w-5 h-5 text-amber-600" />
            <span>Email</span>
          </a>
        </div>

        {typeof navigator !== 'undefined' && navigator.share && (
          <button
            onClick={handleNativeShare}
            className="mt-4 w-full py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4 text-stone-500" /> Open System Share Menu
          </button>
        )}
      </div>
    </div>
  );
};
