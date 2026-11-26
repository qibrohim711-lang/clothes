import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';
import { ImageReveal } from '../common/MotionPrimitives';

const CURATED_STRIP_SLUGS = ['shirts', 'jackets', 'jeans', 'dresses', 'shoes', 'accessories'];

export const CategoryGrid: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let isMounted = true;
    categoriesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data) setCategories(data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const stripCategories = CURATED_STRIP_SLUGS.map((slug) =>
    categories.find((c) => c.slug === slug)
  ).filter((c): c is Category => Boolean(c));

  return (
    <section className="bg-[#FFFFFF]">
      {/* Monumental Women & Men Lookbook Split (4:5 panels) */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-b border-[#E6E6E4] md:divide-x divide-[#E6E6E4]">
        {/* WOMEN Lookbook Panel */}
        <Link
          to="/catalog?gender=Women"
          className="group relative aspect-[4/5] w-full overflow-hidden bg-[#F4F4F2] block"
        >
          <ImageReveal
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85"
            alt="Women's Architectural Collection"
            className="w-full h-full"
            imgClassName="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/55 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex items-end justify-between text-[#FFFFFF] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-80 block mb-1">
                Editorial 01
              </span>
              <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em] uppercase">
                WOMEN
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em]">
              <span>Explore</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.35} />
            </span>
          </div>
        </Link>

        {/* MEN Lookbook Panel */}
        <Link
          to="/catalog?gender=Men"
          className="group relative aspect-[4/5] w-full overflow-hidden bg-[#F4F4F2] block border-t md:border-t-0 border-[#E6E6E4]"
        >
          <ImageReveal
            src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=85"
            alt="Men's Architectural Collection"
            className="w-full h-full"
            delay={0.12}
            imgClassName="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/55 via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex items-end justify-between text-[#FFFFFF] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-80 block mb-1">
                Editorial 02
              </span>
              <h2 className="text-2xl sm:text-3xl font-light tracking-[-0.02em] uppercase">
                MEN
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em]">
              <span>Explore</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.35} />
            </span>
          </div>
        </Link>
      </div>

      {/* Horizontal Minimalist Category Strip with 1px Hairlines */}
      {stripCategories.length > 0 && (
        <div className="border-b border-[#E6E6E4] bg-[#FFFFFF]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 overflow-x-auto">
            <div className="flex items-center justify-between min-w-max divide-x divide-[#E6E6E4]">
              {stripCategories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/catalog?category=${cat.slug}`}
                  className="flex-1 px-6 sm:px-10 py-5 text-center text-[11px] uppercase tracking-[0.2em] text-[#737373] hover:text-[#0A0A0A] hover:bg-[#F4F4F2] transition-colors whitespace-nowrap"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
