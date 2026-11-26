import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { branchesAPI } from '../../services/api';
import { Branch } from '../../types';
import { TextReveal, FadeInUp, ImageReveal, EditorialLink } from '../common/MotionPrimitives';

export const AboutStoreSection: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data) setBranches(data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="bg-[#FFFFFF]">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Studio Photograph */}
        <div className="lg:col-span-6 lg:border-r border-b lg:border-b-0 border-[#E6E6E4] aspect-[4/5] lg:aspect-auto lg:min-h-[640px] overflow-hidden">
          <ImageReveal
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
            alt="STYLESTORE Architectural Studio"
            className="w-full h-full"
          />
        </div>

        {/* Right Editorial Philosophy */}
        <div className="lg:col-span-6 px-5 sm:px-10 lg:px-16 py-16 sm:py-24 flex flex-col justify-between space-y-12">
          <div className="space-y-6">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block">
              House Philosophy
            </span>

            <TextReveal>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-[-0.025em] leading-[1.1] text-[#0A0A0A]">
                Material honesty meets <span className="font-serif italic">precision fit.</span>
              </h2>
            </TextReveal>

            <FadeInUp delay={0.1}>
              <p className="text-xs sm:text-sm text-[#737373] font-light leading-relaxed max-w-md">
                Designed around quiet luxury proportions, every garment unites natural Italian wool mills with real-time omni-channel inventory across our physical fitting salons.
              </p>
            </FadeInUp>
          </div>

          <FadeInUp delay={0.15} className="space-y-6">
            <div className="border-t border-[#E6E6E4] pt-6">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block mb-4">
                Flagship Locations ({branches.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                {branches.map((b) => (
                  <div key={b._id} className="space-y-1">
                    <p className="font-medium text-[#0A0A0A]">{b.name}</p>
                    <p className="text-[11px] text-[#737373] font-light">{b.address}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-8 pt-2">
              <EditorialLink
                to="/about"
                className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#0A0A0A]"
              >
                Read Atelier Story
              </EditorialLink>
              <Link
                to="/contact"
                className="text-[11px] uppercase tracking-[0.18em] text-[#737373] hover:text-[#0A0A0A] transition-colors"
              >
                Book Private Fitting
              </Link>
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
};
