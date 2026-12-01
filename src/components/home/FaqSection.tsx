import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import { MaskedReveal, LUXURY_EASE } from '../common/EkonMotion';

export const FaqSection: React.FC = () => {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24 sm:py-28 bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] border-t border-black/[0.12] dark:border-white/[0.14] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Heading Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
              {t.faq.eyebrow}
            </span>
            <MaskedReveal>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[-0.03em]">
                {t.faq.title}
              </h2>
            </MaskedReveal>
            <p className="text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] font-light leading-relaxed max-w-md">
              {t.faq.subtitle}
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] text-[11px] font-bold uppercase tracking-[0.18em] hover:opacity-85 transition-opacity"
              >
                <span>{t.faq.contactCta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          </div>

          {/* Right Smooth Accordion List */}
          <div className="lg:col-span-7 border-t border-black/[0.12] dark:border-white/[0.14] divide-y divide-black/[0.12] dark:divide-white/[0.14]">
            {t.faq.items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-6 text-left group"
                  >
                    <span className="text-sm sm:text-base font-medium tracking-[-0.01em] group-hover:opacity-75 transition-opacity">
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border border-black/[0.12] dark:border-white/[0.14] flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? 'rotate-45 bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505]'
                          : ''
                      }`}
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.38, ease: LUXURY_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pt-4 pr-10 text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] font-light leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
