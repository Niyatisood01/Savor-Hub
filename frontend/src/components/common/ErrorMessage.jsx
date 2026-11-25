import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const ErrorMessage = ({
  message = 'An unexpected error occurred.',
  onRetry = null,
}) => {
  return (
    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center max-w-lg mx-auto my-8">
      <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-6 h-6 text-rose-600" />
      </div>
      <h3 className="text-lg font-bold text-rose-950 mb-1">Something went wrong</h3>
      <p className="text-sm text-rose-700 mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-rose-300 rounded-xl text-rose-800 text-sm font-semibold hover:bg-rose-100 transition shadow-sm"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      )}
    </div>
  );
};
