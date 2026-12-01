import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Feather, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { branchesAPI } from '../services/api';
import { Branch } from '../types';
import { MaskedReveal } from '../components/common/EkonMotion';

export const AboutPage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data) {
          setBranches(data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const pillars = [
    {
      num: '01',
      title: 'Traceable Fibers',
      desc: 'Virgin wool spun in Biella, Italy; grade-A cashmere ethically collected from free-roaming herds in Mongolia.',
    },
    {
      num: '02',
      title: 'Architectural Cut',
      desc: 'Garments engineered around human kinetics. Shoulders, pleats, and lapels drape naturally with strength and poise.',
    },
    {
      num: '03',
      title: 'Direct Atelier Value',
      desc: 'By bypassing conventional middlemen, we offer bespoke Savile Row standard tailoring at transparent valuations.',
    },
    {
      num: '04',
      title: 'Omni-Channel Retail',
      desc: 'Boutiques that serve as fitting salons, garment archives, and same-day pickup hubs synced with real-time stock.',
    },
  ];

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-6 sm:py-10 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* Hero Section */}
        <div className="mt-6 mb-16 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/[0.15] dark:border-white/[0.18] bg-[#F2F2F0] dark:bg-[#111111] text-[10px] font-semibold uppercase tracking-[0.2em] mb-4">
            <Feather className="w-3.5 h-3.5" />
            <span>The STYLESTORE Atelier</span>
          </div>
          <MaskedReveal immediate>
            <h1 className="text-4xl sm:text-6xl font-bold uppercase tracking-[-0.03em] leading-[1.05] mb-6">
              Architectural Purism in Modern Fashion.
            </h1>
          </MaskedReveal>
          <p className="text-[#6E6E6E] dark:text-[#8E8E8E] text-sm sm:text-base leading-relaxed font-light">
            Founded with a singular conviction: that true luxury lies in traceable natural fibers, meticulous structural tailoring, and an enduring connection between garment and wearer.
          </p>
        </div>

        {/* Visual Story Banner */}
        <div className="relative aspect-[16/8] sm:aspect-[21/9] rounded-2xl overflow-hidden shadow-2xl mb-20 bg-[#111111] border border-black/[0.12] dark:border-white/[0.14]">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85"
            alt="STYLESTORE Atelier Flagship"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-transparent to-transparent flex items-end p-8 sm:p-12">
            <div className="text-white max-w-lg">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/75 font-semibold block mb-1">
                Atelier Flagship • Tashkent
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]">
                Where digital retail meets bespoke physical craftsmanship.
              </h3>
            </div>
          </div>
        </div>

        {/* The Four Pillars */}
        <div className="mb-20">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-2">
              Guiding Principles
            </span>
            <h2 className="text-3xl font-bold uppercase tracking-[-0.02em]">
              The Four Pillars of the House
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((p) => (
              <div
                key={p.num}
                className="p-8 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.12] dark:border-white/[0.14] space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] flex items-center justify-center text-sm font-bold tabular-nums">
                  {p.num}
                </div>
                <h3 className="text-base font-bold uppercase tracking-[-0.01em]">{p.title}</h3>
                <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed font-light">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Physical Retail Network */}
        <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-12 border border-black/[0.12] dark:border-white/[0.14] mb-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
                Our Physical Presence
              </span>
              <h2 className="text-3xl font-bold uppercase tracking-[-0.02em]">
                {branches.length || 3} Flagship Fitting Salons
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] hover:opacity-75 transition-opacity"
            >
              <span>Book In-Store Concierge Fitting</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {branches.map((branch) => (
              <div
                key={branch._id}
                className="p-6 rounded-xl bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.1] dark:border-white/[0.12] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E]">
                    {branch.phone}
                  </span>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-black/[0.12] dark:border-white/[0.14]">
                    Flagship
                  </span>
                </div>
                <h4 className="text-base font-bold">{branch.name}</h4>
                <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed font-light">
                  {branch.address}
                </p>
                <div className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] pt-2 border-t border-black/[0.08] dark:border-white/[0.1]">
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
