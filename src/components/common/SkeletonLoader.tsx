import React from 'react';

interface SkeletonLoaderProps {
  type?: 'card' | 'details' | 'list' | 'category';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'card', count = 4 }) => {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col bg-white rounded-2xl overflow-hidden border border-stone-100 animate-pulse"
          >
            <div className="aspect-[3/4] bg-stone-200/80 w-full" />
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-3 bg-stone-200 rounded w-16" />
                <div className="h-3 bg-stone-200 rounded w-10" />
              </div>
              <div className="h-5 bg-stone-200 rounded w-4/5" />
              <div className="flex gap-1.5 pt-1">
                <div className="w-4 h-4 rounded-full bg-stone-200" />
                <div className="w-4 h-4 rounded-full bg-stone-200" />
                <div className="w-4 h-4 rounded-full bg-stone-200" />
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-stone-100">
                <div className="h-4 bg-stone-200 rounded w-14" />
                <div className="h-3 bg-stone-200 rounded w-12" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'details') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse py-8">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="aspect-[3/4] bg-stone-200 rounded-2xl w-full" />
          <div className="grid grid-cols-4 gap-4">
            <div className="aspect-square bg-stone-200 rounded-xl" />
            <div className="aspect-square bg-stone-200 rounded-xl" />
            <div className="aspect-square bg-stone-200 rounded-xl" />
            <div className="aspect-square bg-stone-200 rounded-xl" />
          </div>
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="h-4 bg-stone-200 rounded w-24" />
          <div className="h-8 bg-stone-200 rounded w-3/4" />
          <div className="h-6 bg-stone-200 rounded w-32" />
          <div className="space-y-2 py-4 border-y border-stone-200">
            <div className="h-4 bg-stone-200 rounded w-full" />
            <div className="h-4 bg-stone-200 rounded w-5/6" />
            <div className="h-4 bg-stone-200 rounded w-2/3" />
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-stone-200 rounded w-20" />
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-stone-200" />
              <div className="w-8 h-8 rounded-full bg-stone-200" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-stone-200 rounded w-20" />
            <div className="flex gap-2">
              <div className="w-12 h-10 rounded-lg bg-stone-200" />
              <div className="w-12 h-10 rounded-lg bg-stone-200" />
              <div className="w-12 h-10 rounded-lg bg-stone-200" />
            </div>
          </div>
          <div className="h-14 bg-stone-200 rounded-xl w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-20 bg-stone-200/70 rounded-xl w-full" />
      ))}
    </div>
  );
};
