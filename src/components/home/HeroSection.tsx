import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-[#111111] text-white">
      {/* Background Editorial Image with Minimalist Luxury Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2000&q=85"
          alt="STYLESTORE Autumn/Winter collection"
          className="w-full h-full object-cover object-[center_30%] opacity-40 scale-102 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/40 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-36 lg:py-44 flex flex-col justify-center min-h-[85vh]">
        <div className="max-w-2xl space-y-6">
          <div className="inline-block px-3 py-1 border border-[#C5A46D] bg-[#111111]/80 backdrop-blur-xs">
            <span className="font-semibold uppercase tracking-[0.25em] text-[10px] text-[#C5A46D]">
              Autumn / Winter 2026 Collection
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08]">
            Architectural Lines. <br />
            <span className="italic font-light font-serif text-stone-200">Enduring Form.</span>
          </h1>

          <p className="text-sm sm:text-base text-stone-300 font-light leading-relaxed max-w-lg">
            A refined collection of double-faced Italian wools, Mongolian cashmere knitwear, and structured tailoring. Crafted for timeless elegance.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#111111] hover:bg-[#C5A46D] hover:text-white font-semibold text-xs tracking-widest uppercase transition-all shadow-md"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/catalog?category=jackets"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-transparent hover:bg-white/10 text-white border border-white font-semibold text-xs tracking-widest uppercase transition-all"
            >
              <span>Explore Outerwear</span>
            </Link>
          </div>
        </div>

        {/* Brand Highlights Ticker */}
        <div className="mt-16 sm:mt-24 pt-6 border-t border-white/15 grid grid-cols-2 md:grid-cols-3 gap-6 text-xs text-stone-300 max-w-3xl">
          <div>
            <span className="font-semibold text-white block uppercase tracking-wider text-[11px]">
              Italian Provenance
            </span>
            <span className="text-[11px] text-stone-400 font-light">Noble wools & Tuscan leather</span>
          </div>
          <div>
            <span className="font-semibold text-white block uppercase tracking-wider text-[11px]">
              Multi-Branch Inventory
            </span>
            <span className="text-[11px] text-stone-400 font-light">Stock synced across 3 flagship stores</span>
          </div>
          <div className="hidden md:block">
            <span className="font-semibold text-white block uppercase tracking-wider text-[11px]">
              Salon Alterations
            </span>
            <span className="text-[11px] text-stone-400 font-light">Complimentary in-store master tailoring</span>
          </div>
        </div>
      </div>
    </section>
  );
};
