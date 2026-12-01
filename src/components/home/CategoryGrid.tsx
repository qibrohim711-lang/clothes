import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { categoriesAPI } from '../../services/api';
import { Category } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import {
  MaskedReveal,
  EditorialLink,
  FloatingCursorPreview,
} from '../common/EkonMotion';

const CURATED_STRIP_SLUGS = ['shirts', 'jackets', 'jeans', 'dresses', 'shoes', 'accessories'];

export const CategoryGrid: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [hoverPreview, setHoverPreview] = useState<{ image: string; label: string } | null>(null);
  const { t } = useLanguage();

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

  const editorialCards = [
    {
      index: '01',
      title: t.collections.newArrivals,
      subtitle: t.collections.newArrivalsSub,
      to: '/catalog?sort=newest',
      image:
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=85',
    },
    {
      index: '02',
      title: t.collections.womensCollection,
      subtitle: t.collections.womensCollectionSub,
      to: '/catalog?gender=Women',
      image:
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85',
    },
    {
      index: '03',
      title: t.collections.mensCollection,
      subtitle: t.collections.mensCollectionSub,
      to: '/catalog?gender=Men',
      image:
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85',
    },
    {
      index: '04',
      title: t.collections.bestSellers,
      subtitle: t.collections.bestSellersSub,
      to: '/catalog?sort=best-selling',
      image:
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=85',
    },
    {
      index: '05',
      title: t.collections.specialOffers,
      subtitle: t.collections.specialOffersSub,
      to: '/catalog?sale=true',
      image:
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=85',
    },
  ];

  return (
    <section className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] transition-colors duration-300">
      {/* 1. Horizontal Editorial Collections Strip */}
      <div className="py-20 sm:py-24 border-b border-black/[0.12] dark:border-white/[0.14]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
                {t.collections.label}
              </span>
              <MaskedReveal>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[-0.03em]">
                  {t.collections.heading}
                </h2>
              </MaskedReveal>
            </div>
            <EditorialLink
              to="/catalog"
              className="text-[11px] uppercase tracking-[0.18em] font-semibold"
            >
              {t.collections.viewCatalog}
            </EditorialLink>
          </div>

          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2 snap-x">
            {editorialCards.map((card) => (
              <Link
                key={card.index}
                to={card.to}
                className="group relative min-w-[260px] sm:min-w-[290px] lg:min-w-[260px] lg:flex-1 aspect-[3/4] rounded-2xl overflow-hidden bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.08] dark:border-white/[0.14] snap-start shrink-0"
              >
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/85 via-[#050505]/25 to-transparent" />

                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full backdrop-blur-md bg-white/15 border border-white/25 text-[10px] font-semibold tracking-[0.16em] text-white">
                    {card.index}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3 text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-white/75 mb-1">
                      {card.subtitle}
                    </p>
                    <h3 className="text-sm sm:text-base font-bold uppercase tracking-[-0.02em]">
                      {card.title}
                    </h3>
                  </div>
                  <span className="w-8 h-8 rounded-full backdrop-blur-md bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Interactive Category Showcase (01–04 Rows with Floating Cursor Image Preview) */}
      <div className="py-20 sm:py-24 border-b border-black/[0.12] dark:border-white/[0.14] relative">
        <FloatingCursorPreview
          activeImage={hoverPreview?.image || null}
          activeLabel={hoverPreview?.label}
        />

        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
                {t.showcase.label}
              </span>
              <MaskedReveal>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[-0.03em]">
                  {t.showcase.heading}
                </h2>
              </MaskedReveal>
            </div>
          </div>

          <div className="border-t border-black/[0.12] dark:border-white/[0.14] divide-y divide-black/[0.12] dark:divide-white/[0.14]">
            {t.showcase.rows.map((row) => (
              <Link
                key={row.number}
                to={`/catalog?category=${row.slug}`}
                onMouseEnter={() => setHoverPreview({ image: row.image, label: row.title })}
                onMouseLeave={() => setHoverPreview(null)}
                className="group py-7 sm:py-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2 sm:px-4 rounded-xl hover:bg-[#F2F2F0] dark:hover:bg-[#111111] transition-colors duration-300"
              >
                <div className="flex items-start sm:items-center gap-5 sm:gap-10">
                  <span className="text-xs font-semibold tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] tabular-nums pt-1 sm:pt-0">
                    {row.number}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-3xl font-light tracking-[-0.02em] uppercase group-hover:translate-x-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                      {row.title}
                    </h3>
                    <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] font-light mt-1">
                      {row.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 pl-9 sm:pl-0">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                    {row.countLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-black/[0.14] dark:border-white/[0.18] text-[10px] font-semibold uppercase tracking-[0.16em] group-hover:bg-[#0A0A0A] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#050505] transition-colors">
                    <span>{t.showcase.explore}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Live Database Category Quick Pills */}
          {stripCategories.length > 0 && (
            <div className="pt-8 flex flex-wrap items-center gap-2.5">
              {stripCategories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/catalog?category=${cat.slug}`}
                  className="px-4 py-2 rounded-lg bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.1] dark:border-white/[0.14] hover:border-[#0A0A0A] dark:hover:border-white text-[11px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
