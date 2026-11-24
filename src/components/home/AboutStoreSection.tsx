import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { mockBranches } from '../../data/mockData';
import { branchesAPI } from '../../services/api';
import { Branch } from '../../types';

export const AboutStoreSection: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>(mockBranches);

  useEffect(() => {
    let isMounted = true;
    branchesAPI.getAll().then((data) => {
      if (isMounted && data && data.length > 0) {
        setBranches(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);
  return (
    <section className="py-24 bg-[#F8F8F8] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Editorial Visual */}
          <div className="lg:col-span-6 relative">
            <div className="aspect-[4/5] bg-stone-200 overflow-hidden shadow-xl border border-[#E5E5E5]">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
                alt="STYLESTORE boutique interior"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Overlay badge */}
            <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white p-5 shadow-xl border border-[#E5E5E5] max-w-xs">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A46D] block mb-1">
                Omni-Channel Retail
              </span>
              <h4 className="font-serif text-sm font-bold text-[#111111]">
                3 Flagship Salons
              </h4>
              <p className="text-xs text-[#767676] mt-1 font-light">
                Same-day boutique collection & private tailoring in New York and Beverly Hills.
              </p>
            </div>
          </div>

          {/* Text Story */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block">
              The House of STYLESTORE
            </span>

            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#111111] tracking-tight leading-[1.15]">
              Architectural purity, crafted for modern life.
            </h2>

            <p className="text-[#333333] text-sm sm:text-base leading-relaxed font-light">
              We design enduring garments grounded in European minimalism, noble natural textiles, and bespoke Savile Row standard craftsmanship. By merging our physical salon fitting rooms with live digital inventory, STYLESTORE delivers an elevated luxury shopping experience.
            </p>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#E5E5E5]">
              <div>
                <span className="font-serif text-2xl font-bold text-[#111111]">100%</span>
                <p className="text-xs text-[#767676] mt-0.5">Traceable natural fibers from Biella & Mongolia</p>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[#111111]">3 Salons</span>
                <p className="text-xs text-[#767676] mt-0.5">Physical stores with real-time stock availability</p>
              </div>
            </div>

            {/* Branches Pills */}
            <div className="pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#767676] block mb-2">
                Visit Our Flagships:
              </span>
              <div className="flex flex-wrap gap-2">
                {branches.map((b) => (
                  <span
                    key={b._id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E5E5E5] text-xs text-[#333333] font-medium"
                  >
                    <MapPin className="w-3 h-3 text-[#C5A46D]" />
                    <span>{b.name}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-colors"
              >
                <span>Read Brand Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
              >
                <span>Store Locations</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
