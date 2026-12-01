import React from 'react';

interface SkeletonLoaderProps {
  type?: 'card' | 'details' | 'list' | 'category';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'card', count = 4 }) => {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="flex flex-col animate-pulse">
            <div className="aspect-[3/4] rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] w-full" />
            <div className="pt-3.5 space-y-2">
              <div className="h-2.5 rounded-md bg-[#F2F2F0] dark:bg-[#111111] w-16" />
              <div className="h-3.5 rounded-md bg-[#F2F2F0] dark:bg-[#111111] w-4/5" />
              <div className="h-3.5 rounded-md bg-[#F2F2F0] dark:bg-[#111111] w-16" />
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
          <div className="aspect-[3/4] rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] w-full" />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="h-3 rounded-md bg-[#F2F2F0] dark:bg-[#111111] w-24" />
          <div className="h-8 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] w-3/4" />
          <div className="h-6 rounded-md bg-[#F2F2F0] dark:bg-[#111111] w-28" />
          <div className="h-12 rounded-lg bg-black/10 dark:bg-white/10 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-20 rounded-xl bg-[#F2F2F0] dark:bg-[#111111] w-full" />
      ))}
    </div>
  );
};
