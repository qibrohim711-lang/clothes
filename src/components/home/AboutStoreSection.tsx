import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { branchesAPI } from '../../services/api';
import { Branch } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { MaskedReveal, FadeInUp, ImageReveal, EditorialLink } from '../common/EkonMotion';

export const AboutStoreSection: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const { t } = useLanguage();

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
    <section className="py-20 md:py-28 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Studio Photograph */}
        <div className="lg:col-span-6 aspect-[4/5] lg:h-[640px] rounded-2xl overflow-hidden border border-black/[0.1] dark:border-white/[0.14]">
          <ImageReveal
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85"
            alt="STYLESTORE Architectural Studio"
            className="w-full h-full"
          />
        </div>

        {/* Right Editorial Philosophy */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-12 py-4">
          <div className="space-y-6">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
              {t.sections.housePhilosophy}
            </span>

            <MaskedReveal>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[-0.03em] leading-[1.06]">
                {t.sections.atelierTitle}
              </h2>
            </MaskedReveal>

            <FadeInUp delay={0.1}>
              <p className="text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] font-light leading-relaxed max-w-lg">
                {t.sections.atelierDesc}
              </p>
            </FadeInUp>
          </div>

          <FadeInUp delay={0.15} className="space-y-6">
            <div className="border-t border-black/[0.12] dark:border-white/[0.14] pt-6">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-4">
                {t.sections.flagshipLocations} ({branches.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                {branches.map((b) => (
                  <div
                    key={b._id}
                    className="p-3.5 rounded-xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.08] dark:border-white/[0.12] space-y-1"
                  >
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E] font-light">{b.address}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <EditorialLink
                to="/about"
                className="text-[11px] uppercase tracking-[0.18em] font-semibold"
              >
                {t.sections.readAtelierStory}
              </EditorialLink>
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-lg border border-black/[0.15] dark:border-white/[0.2] text-[11px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-[#0A0A0A] dark:hover:text-white hover:border-[#0A0A0A] dark:hover:border-white transition-colors"
              >
                {t.sections.bookPrivateFitting}
              </Link>
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
};
