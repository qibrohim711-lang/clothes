import React from 'react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav aria-label="Breadcrumb" className="py-2">
      <ol className="flex items-center flex-wrap gap-2 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E]">
        <li>
          <Link to="/" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
            Home
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              <span className="text-black/25 dark:text-white/25">/</span>
              {item.href && !isLast ? (
                <Link
                  to={item.href}
                  className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="text-[#0A0A0A] dark:text-white font-semibold truncate max-w-[200px] sm:max-w-none"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
