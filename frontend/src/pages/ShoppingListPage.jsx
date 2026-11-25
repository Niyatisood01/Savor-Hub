import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { shoppingListService } from '../services/shoppingListService.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  ShoppingBag,
  Trash2,
  Printer,
  Copy,
  Check,
  Plus,
  Compass,
  CheckSquare,
  Square,
} from 'lucide-react';

export const ShoppingListPage = () => {
  const [listData, setListData] = useState({ items: [], recipes: [] });
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  useEffect(() => {
    loadList();
  }, []);

  const loadList = () => {
    const local = shoppingListService.getLocalList();
    setListData(local);
  };

  const handleToggleCheck = (itemId) => {
    const updated = shoppingListService.toggleItemChecked(itemId);
    setListData({ ...updated });
  };

  const handleRemoveItem = (itemId) => {
    const updated = shoppingListService.removeItem(itemId);
    setListData({ ...updated });
    toast.info('Item removed.');
  };

  const handleClearAll = () => {
    const cleared = shoppingListService.clearAll();
    setListData(cleared);
    toast.info('Shopping list cleared.');
  };

  const handleCopyText = async () => {
    if (listData.items.length === 0) return;

    const lines = [
      '🛒 SavorHub Shopping List:',
      ...listData.recipes.map((r) => `• Recipe: ${r.title} (${r.desiredServings} servings)`),
      '',
      'Ingredients to Buy:',
      ...listData.items.map((i) => {
        const qtyStr = i.qty !== null && i.qty !== undefined ? `${i.qty} ` : '';
        const unitStr = i.unit ? `${i.unit} ` : '';
        const checkedBox = i.checked ? '[x]' : '[ ]';
        const notesStr = i.notes ? ` (${i.notes})` : '';
        return `${checkedBox} ${qtyStr}${unitStr}${i.name}${notesStr}`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      toast.success('Shopping list copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Failed to copy to clipboard.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const uncheckedItems = listData.items.filter((i) => !i.checked);
  const checkedItems = listData.items.filter((i) => i.checked);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 print:py-0 print:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta mb-1">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Smart Grocery Planner</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900">
            Shopping List
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Scaled and aggregated ingredient quantities from your chosen recipes.
          </p>
        </div>

        {listData.items.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={handleClearAll}
              className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
              title="Clear list"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {listData.items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center max-w-md mx-auto my-12">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-terracotta">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="font-display font-bold text-lg text-stone-900 mb-1">
            Your shopping list is empty
          </h3>
          <p className="text-xs text-stone-500 mb-6 leading-relaxed">
            Open any recipe and click <span className="font-semibold text-stone-800">"Add to Smart Shopping List"</span> to scale ingredients and generate your grocery checklist!
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-700 hover:bg-primary-800 text-white font-bold text-xs rounded-xl transition shadow-sm"
          >
            <Compass className="w-4 h-4" /> Explore Recipes
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Recipes Included Pill Bar */}
          {listData.recipes.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block mb-2">
                Recipes Included:
              </span>
              <div className="flex flex-wrap gap-2">
                {listData.recipes.map((r, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-amber-200 rounded-xl text-xs font-semibold text-stone-800 shadow-xs"
                  >
                    <span>{r.title}</span>
                    <span className="text-amber-700 font-bold">({r.desiredServings} servings)</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Checklist Items */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-6">
            <div>
              <h2 className="font-display font-bold text-lg text-stone-900 mb-3">
                To Buy ({uncheckedItems.length})
              </h2>

              <div className="space-y-2">
                {uncheckedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 hover:bg-emerald-50/50 border border-stone-100 transition group"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleCheck(item.id)}
                      className="flex items-start gap-3 flex-1 text-left"
                    >
                      <Square className="w-4 h-4 text-stone-400 group-hover:text-primary-700 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-stone-800">
                        <span className="font-bold text-stone-900 mr-1.5">
                          {item.qty !== null ? `${item.qty} ` : ''}
                          {item.unit}
                        </span>
                        <span>{item.name}</span>
                        {item.notes && (
                          <span className="text-[11px] text-stone-400 block mt-0.5">
                            ({item.notes})
                          </span>
                        )}
                        {item.recipes && item.recipes.length > 0 && (
                          <span className="text-[10px] text-stone-400 block mt-0.5">
                            From: {item.recipes.join(', ')}
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-stone-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Completed / Checked Off Items */}
            {checkedItems.length > 0 && (
              <div className="pt-4 border-t border-stone-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
                  In Basket / Checked Off ({checkedItems.length})
                </h2>

                <div className="space-y-2">
                  {checkedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-stone-50/60 border border-transparent transition text-stone-400 line-through"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleCheck(item.id)}
                        className="flex items-start gap-3 flex-1 text-left"
                      >
                        <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <div className="text-xs">
                          <span className="mr-1.5">
                            {item.qty !== null ? `${item.qty} ` : ''}
                            {item.unit}
                          </span>
                          <span>{item.name}</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1.5 text-stone-300 hover:text-rose-600 transition"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
