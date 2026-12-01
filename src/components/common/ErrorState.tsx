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
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 mb-5 border border-red-500/20">
        <AlertTriangle className="w-8 h-8 stroke-[1.5]" />
      </div>

      <h2 className="text-2xl font-bold uppercase tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2">
        {title}
      </h2>
      <p className="text-[#6E6E6E] dark:text-[#8E8E8E] text-sm leading-relaxed mb-8 font-light">
        {message}
      </p>

      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs font-bold tracking-wider uppercase hover:opacity-85 transition-opacity"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        )}
        {showHomeLink && (
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 rounded-lg border border-black/[0.15] dark:border-white/[0.18] text-xs font-semibold tracking-wider uppercase hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            Return to Atelier
          </Link>
        )}
      </div>
    </div>
  );
};
