import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-24 sm:py-32 flex items-center justify-center px-4 bg-[#FCFCFC]">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-600 mx-auto mb-6">
          <Compass className="w-8 h-8 text-stone-500" />
        </div>
        <span className="text-xs font-semibold tracking-widest uppercase text-brand-600 block mb-2">
          404 Atelier Error
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-fashion-black mb-3">
          Page Not In Archive
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mb-8 leading-relaxed font-light">
          The requested page or collection does not exist or has been retired to our private archives.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-fashion-black hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md"
          >
            Return to Home
          </Link>
          <Link
            to="/catalog"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-800 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    </div>
  );
};
