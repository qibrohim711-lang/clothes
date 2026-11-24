import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { mockCategories } from '../../data/mockData';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';

export const CategoryGrid: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>(mockCategories);

  useEffect(() => {
    let isMounted = true;
    categoriesAPI.getAll().then((data) => {
      if (isMounted && data && data.length > 0) {
        setCategories(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Required: Men, Women, Kids, Accessories, Shoes
  const featuredCategorySlugs = ['men', 'women', 'kids', 'accessories', 'shoes'];
  const categoriesToDisplay = featuredCategorySlugs
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter((c): c is Category => Boolean(c));

  return (
    <section className="py-20 bg-[#F8F8F8] border-b border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              Curated Wardrobe
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/catalog"
            className="group mt-3 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
          >
            <span>View All Categories</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Visual Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categoriesToDisplay.map((cat) => (
            <Link
              key={cat._id}
              to={`/catalog?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-white border border-[#E5E5E5] hover:border-[#111111] transition-all shadow-xs"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between text-white">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-[#C5A46D] font-bold block mb-0.5">
                    Collection
                  </span>
                  <h3 className="font-serif text-xl font-bold capitalize text-white group-hover:text-[#C5A46D] transition-colors">
                    {cat.name}
                  </h3>
                </div>

                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white group-hover:bg-[#C5A46D] transition-colors shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
