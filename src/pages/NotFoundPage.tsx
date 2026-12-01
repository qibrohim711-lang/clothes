import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-24 sm:py-32 flex items-center justify-center px-4 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white transition-colors duration-300">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] flex items-center justify-center mx-auto mb-6">
          <Compass className="w-8 h-8 opacity-75" />
        </div>
        <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
          404 Atelier Error
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em] mb-3">
          Page Not In Archive
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] mb-8 leading-relaxed font-light">
          The requested page or collection does not exist or has been retired to our private archives.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-xs font-bold uppercase tracking-wider hover:opacity-85 transition-opacity"
          >
            Return to Home
          </Link>
          <Link
            to="/catalog"
            className="w-full sm:w-auto px-6 py-3 rounded-lg border border-black/[0.15] dark:border-white/[0.2] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
};
