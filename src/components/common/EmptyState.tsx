import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Sparkles,
  title,
  description,
  actionText,
  actionHref,
  onActionClick,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 max-w-md mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-600 mb-5 shadow-inner">
        <Icon className="w-8 h-8 text-stone-500 stroke-[1.5]" />
      </div>

      <h3 className="font-serif text-2xl font-medium text-stone-900 mb-2">{title}</h3>
      <p className="text-stone-500 text-sm leading-relaxed mb-6">{description}</p>

      {actionText && (
        actionHref ? (
          <Link
            to={actionHref}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-fashion-black hover:bg-stone-800 text-white text-xs font-semibold tracking-wider uppercase transition-colors shadow-md"
          >
            {actionText}
          </Link>
        ) : (
          <button
            onClick={onActionClick}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-fashion-black hover:bg-stone-800 text-white text-xs font-semibold tracking-wider uppercase transition-colors shadow-md"
          >
            {actionText}
          </button>
        )
      )}
    </div>
  );
};
