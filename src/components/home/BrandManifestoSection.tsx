import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ScrollIlluminationText, FadeInUp } from '../common/EkonMotion';

export const BrandManifestoSection: React.FC = () => {
  const { t } = useLanguage();

  const stats = [
    { value: '10K+', label: t.manifesto.statClients },
    { value: '100%', label: t.manifesto.statFibers },
    { value: '50+', label: t.manifesto.statEditions },
    { value: '4.9/5', label: t.manifesto.statRating },
  ];

  return (
    <section className="py-24 sm:py-28 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] border-b border-black/[0.12] dark:border-white/[0.14] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-20">
        {/* Eyebrow + Scroll-Linked Illuminated Manifesto Paragraph */}
        <div className="max-w-5xl space-y-6">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
            {t.manifesto.label}
          </span>

          <ScrollIlluminationText
            text={t.manifesto.statement}
            className="text-2xl sm:text-4xl lg:text-[42px] font-light tracking-[-0.025em] leading-[1.22]"
          />
        </div>

        {/* 4-Column Big Metrics Grid */}
        <FadeInUp>
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-black/[0.12] dark:border-white/[0.14] pt-10 gap-8 lg:gap-0 lg:divide-x divide-black/[0.12] dark:divide-white/[0.14]">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`${idx === 0 ? 'lg:pr-8' : idx === 3 ? 'lg:pl-8' : 'lg:px-8'} space-y-2`}
              >
                <div className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] tabular-nums">
                  {stat.value}
                </div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </FadeInUp>
      </div>
    </section>
  );
};
