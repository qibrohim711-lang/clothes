import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const startItem = Math.min((currentPage - 1) * itemsPerPage + 1, totalItems);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6">
      <div className="text-[11px] uppercase tracking-[0.16em] text-[#737373] tabular-nums">
        Showing <span className="text-[#0A0A0A] font-medium">{startItem}</span>–
        <span className="text-[#0A0A0A] font-medium">{endItem}</span> of{' '}
        <span className="text-[#0A0A0A] font-medium">{totalItems}</span> Pieces
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="w-9 h-9 border border-[#E6E6E4] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.35} />
        </button>

        {getPageNumbers().map((page, index) => {
          if (typeof page === 'string') {
            return (
              <span key={`ellipsis-${index}`} className="px-2 py-1 text-[#737373] text-xs">
                …
              </span>
            );
          }

          const isActive = page === currentPage;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-9 h-9 text-xs font-medium border transition-colors tabular-nums ${
                isActive
                  ? 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
                  : 'bg-[#FFFFFF] text-[#0A0A0A] border-[#E6E6E4] hover:border-[#0A0A0A]'
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="w-9 h-9 border border-[#E6E6E4] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.35} />
        </button>
      </nav>
    </div>
  );
};
