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
      <div className="w-12 h-12 bg-[#F4F4F2] border border-[#E6E6E4] flex items-center justify-center text-[#0A0A0A] mb-6">
        <Icon className="w-5 h-5 stroke-[1.35]" />
      </div>

      <h3 className="text-xl font-light tracking-[-0.02em] text-[#0A0A0A] uppercase mb-2">{title}</h3>
      <p className="text-[#737373] text-xs leading-relaxed font-light mb-8">{description}</p>

      {actionText &&
        (actionHref ? (
          <Link
            to={actionHref}
            className="inline-flex items-center justify-center px-8 py-3.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
          >
            {actionText}
          </Link>
        ) : (
          <button
            onClick={handleAction}
            className="inline-flex items-center justify-center px-8 py-3.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
          >
            {actionText}
          </button>
        ))}
    </div>
  );
};
