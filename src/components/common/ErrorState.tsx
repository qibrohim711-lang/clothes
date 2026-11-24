import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showHomeLink?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We encountered an unexpected error while loading this content. Please try refreshing.',
  onRetry,
  showHomeLink = true,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4 max-w-lg mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 mb-5 border border-red-100">
        <AlertTriangle className="w-8 h-8 stroke-[1.5]" />
      </div>

      <h2 className="font-serif text-2xl font-medium text-stone-900 mb-2">{title}</h2>
      <p className="text-stone-500 text-sm leading-relaxed mb-8">{message}</p>

      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fashion-black text-white text-xs font-semibold tracking-wider uppercase hover:bg-stone-800 transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        )}
        {showHomeLink && (
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-xl border border-stone-200 text-stone-700 text-xs font-semibold tracking-wider uppercase hover:bg-stone-50 transition-colors"
          >
            Return to Atelier
          </Link>
        )}
      </div>
    </div>
  );
};
