import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Feather, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { mockBranches } from '../data/mockData';
import { branchesAPI } from '../services/api';
import { Branch } from '../types';

export const AboutPage: React.FC = () => {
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
    <div className="bg-[#F8F8F8] py-6 sm:py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* Hero Section */}
        <div className="mt-6 mb-16 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#C5A46D] bg-white text-xs font-semibold text-[#111111] uppercase tracking-widest mb-4">
            <Feather className="w-3.5 h-3.5 text-[#C5A46D]" />
            <span>The STYLESTORE Atelier</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold text-[#111111] tracking-tight leading-[1.1] mb-6">
            Architectural Purism in Modern Fashion.
          </h1>
          <p className="text-[#333333] text-base sm:text-lg leading-relaxed font-light">
            Founded with a singular conviction: that true luxury lies in traceable natural fibers, meticulous structural tailoring, and an enduring emotional connection between garment and wearer.
          </p>
        </div>

        {/* Visual Story Banner */}
        <div className="relative aspect-[16/8] sm:aspect-[21/9] overflow-hidden shadow-2xl mb-20 bg-[#111111] border border-[#E5E5E5]">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85"
            alt="STYLESTORE Atelier Soho"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-transparent to-transparent flex items-end p-8 sm:p-12">
            <div className="text-white max-w-lg">
              <span className="text-[10px] uppercase tracking-widest text-[#C5A46D] font-bold block mb-1">
                Atelier Soho • New York
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold">
                Where digital retail meets bespoke physical craftsmanship.
              </h3>
            </div>
          </div>
        </div>

        {/* The Four Pillars */}
        <div className="mb-24">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              Guiding Principles
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#111111]">
              The Four Pillars of the House
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-8 bg-white border border-[#E5E5E5] shadow-xs space-y-3">
              <div className="w-10 h-10 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center text-[#111111] font-serif text-lg font-bold">
                01
              </div>
              <h3 className="font-serif text-base font-bold text-[#111111]">Traceable Fibers</h3>
              <p className="text-xs text-[#767676] leading-relaxed font-light">
                Virgin wool spun in Biella, Italy; grade-A cashmere ethically collected from free-roaming herds in Mongolia.
              </p>
            </div>

            <div className="p-8 bg-white border border-[#E5E5E5] shadow-xs space-y-3">
              <div className="w-10 h-10 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center text-[#111111] font-serif text-lg font-bold">
                02
              </div>
              <h3 className="font-serif text-base font-bold text-[#111111]">Architectural Cut</h3>
              <p className="text-xs text-[#767676] leading-relaxed font-light">
                Garments engineered around human kinetics. Shoulders, pleats, and lapels drape naturally with strength and poise.
              </p>
            </div>

            <div className="p-8 bg-white border border-[#E5E5E5] shadow-xs space-y-3">
              <div className="w-10 h-10 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center text-[#111111] font-serif text-lg font-bold">
                03
              </div>
              <h3 className="font-serif text-base font-bold text-[#111111]">Direct Atelier Value</h3>
              <p className="text-xs text-[#767676] leading-relaxed font-light">
                By bypassing conventional middlemen, we offer bespoke Savile Row standard tailoring at transparent valuations.
              </p>
            </div>

            <div className="p-8 bg-white border border-[#E5E5E5] shadow-xs space-y-3">
              <div className="w-10 h-10 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center text-[#111111] font-serif text-lg font-bold">
                04
              </div>
              <h3 className="font-serif text-base font-bold text-[#111111]">Omni-Channel Retail</h3>
              <p className="text-xs text-[#767676] leading-relaxed font-light">
                Boutiques that serve as fitting salons, garment archives, and same-day pickup hubs synced with real-time stock.
              </p>
            </div>
          </div>
        </div>

        {/* Physical Retail Network */}
        <div className="bg-white p-8 sm:p-12 border border-[#E5E5E5] shadow-xs mb-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
                Our Physical Presence
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#111111]">
                3 Flagship Fitting Salons
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C5A46D] transition-colors"
            >
              <span>Book In-Store Concierge Fitting</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {branches.map((branch) => (
              <div
                key={branch._id}
                className="p-6 bg-[#F8F8F8] border border-[#E5E5E5] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">
                    {branch.phone}
                  </span>
                  <span className="text-[10px] font-semibold text-[#111111] bg-white px-2 py-0.5 border border-[#E5E5E5]">
                    Flagship
                  </span>
                </div>
                <h4 className="font-serif text-base font-bold text-[#111111]">{branch.name}</h4>
                <p className="text-xs text-[#767676] leading-relaxed font-light">{branch.address}</p>
                <div className="text-[11px] text-[#767676] pt-2 border-t border-[#E5E5E5]">
                  {branch.workingHours}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
