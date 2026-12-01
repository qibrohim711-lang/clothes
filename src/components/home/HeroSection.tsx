import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { MaskedReveal, FadeInUp, LiveClock, LUXURY_EASE } from '../common/EkonMotion';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  return (
    <section
      ref={heroRef}
      className="relative h-screen min-h-[700px] w-full overflow-hidden bg-[#050505] text-white flex flex-col justify-between"
    >
      {/* Full-Bleed Background Fashion Photography with Parallax & Blur-to-Sharp Entrance */}
      <motion.div style={{ y: parallaxY }} className="absolute inset-0 w-full h-[114%] -top-[4%] z-0">
        <motion.img
          src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=2000&q=85"
          alt="STYLESTORE Autumn Winter Editorial Campaign"
          initial={{ filter: 'blur(12px)', scale: 1.05, opacity: 0.45 }}
          animate={{ filter: 'blur(0px)', scale: 1, opacity: 1 }}
          transition={{ duration: 1.15, delay: 0.65, ease: LUXURY_EASE }}
          className="w-full h-full object-cover object-[center_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-[#050505]/45 to-[#050505]/95" />
      </motion.div>

      {/* Top Spacer for Fixed Header */}
      <div className="h-20 relative z-10" />

      {/* Center Display Headline & Dual CTA Buttons */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 text-center flex flex-col items-center">
        <FadeInUp immediate delay={0.75}>
          <span className="inline-block px-3.5 py-1.5 rounded-full backdrop-blur-md bg-white/10 border border-white/20 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-white/90 font-medium mb-6">
            {t.hero.eyebrow}
          </span>
        </FadeInUp>

        <MaskedReveal immediate delay={0.82}>
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[104px] font-bold uppercase tracking-[-0.03em] leading-[0.95] text-white">
            STYLESTORE<span className="font-light text-white/80">®</span>
          </h1>
        </MaskedReveal>

        <FadeInUp immediate delay={0.95}>
          <p className="mt-6 text-xs sm:text-sm md:text-base text-white/80 font-light leading-relaxed max-w-xl mx-auto">
            {t.hero.subtitle}
          </p>
        </FadeInUp>

        <FadeInUp immediate delay={1.05}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/catalog?gender=Women"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#FFFFFF] text-[#050505] text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-white/90 transition-all shadow-lg"
            >
              <span>{t.hero.shopWomen}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </Link>

            <Link
              to="/catalog?gender=Men"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg backdrop-blur-xl bg-white/10 border border-white/30 text-white hover:bg-white hover:text-[#050505] text-[11px] font-bold uppercase tracking-[0.18em] transition-all"
            >
              <span>{t.hero.shopMen}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.6}
              />
            </Link>
          </div>
        </FadeInUp>
      </div>

      {/* Bottom 4-Column Metadata Strip */}
      <div className="relative z-10 w-full border-t border-white/15 bg-[#050505]/45 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/80">
          <div className="font-medium">{t.hero.metaHouse}</div>
          <div className="md:text-center font-light">{t.hero.metaLocation}</div>
          <div className="md:text-center font-medium text-white">
            <LiveClock />
          </div>
          <div className="text-right font-medium text-white">{t.hero.metaRating}</div>
        </div>
      </div>
    </section>
  );
};
