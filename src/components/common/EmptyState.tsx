import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  onActionClick?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Sparkles,
  title,
  description,
  actionText,
  actionHref,
  onAction,
  onActionClick,
}) => {
  const handleAction = onAction || onActionClick;

  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4 max-w-md mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] flex items-center justify-center text-[#0A0A0A] dark:text-white mb-6">
        <Icon className="w-5 h-5 stroke-[1.4]" />
      </div>

      <h3 className="text-xl font-bold tracking-[-0.02em] text-[#0A0A0A] dark:text-white uppercase mb-2">
        {title}
      </h3>
      <p className="text-[#6E6E6E] dark:text-[#8E8E8E] text-xs leading-relaxed font-light mb-8">
        {description}
      </p>

      {actionText &&
        (actionHref ? (
          <Link
            to={actionHref}
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.18em] font-bold hover:opacity-85 transition-opacity"
          >
            {actionText}
          </Link>
        ) : (
          <button
            onClick={handleAction}
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-white dark:text-[#050505] text-[11px] uppercase tracking-[0.18em] font-bold hover:opacity-85 transition-opacity"
          >
            {actionText}
          </button>
        ))}
    </div>
  );
};
