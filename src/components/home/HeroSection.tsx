import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { TextReveal, FadeInUp, LUXURY_EASE } from '../common/MotionPrimitives';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  return (
    <section
      ref={heroRef}
      className="relative bg-[#FFFFFF] border-b border-[#E6E6E4] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[88vh]">
        {/* Left Editorial Typography Panel (5 Cols) */}
        <div className="lg:col-span-5 px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E6E6E4] bg-[#FFFFFF] relative z-10">
          <div className="space-y-2">
            <TextReveal immediate>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#737373] font-medium block">
                Autumn / Winter 2026 Editorial
              </span>
            </TextReveal>
          </div>

          <div className="my-12 lg:my-0 space-y-6">
            <TextReveal immediate delay={0.1}>
              <h1 className="text-4xl md:text-6xl lg:text-[64px] font-light tracking-[-0.03em] leading-[1.05] text-[#0A0A0A]">
                Sculpted
                <br />
                Silence &amp;
                <br />
                <span className="font-serif italic font-normal">Pure Form.</span>
              </h1>
            </TextReveal>

            <FadeInUp immediate delay={0.28}>
              <p className="text-xs sm:text-sm text-[#737373] font-light leading-relaxed max-w-sm">
                Monochromatic tailoring in Biella virgin wool, unbleached Mongolian cashmere, and architectural leather.
              </p>
            </FadeInUp>

            {/* Dual Sharp Rectangular Buttons with Fill-Slide Hover Transitions */}
            <FadeInUp immediate delay={0.38}>
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <Link
                  to="/catalog?gender=Women"
                  className="group relative overflow-hidden inline-flex items-center justify-center gap-3 px-7 py-4 bg-[#0A0A0A] text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <span>SHOP WOMEN</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.35}
                    />
                  </span>
                </Link>

                <Link
                  to="/catalog?gender=Men"
                  className="group relative overflow-hidden inline-flex items-center justify-center gap-3 px-7 py-4 border border-[#0A0A0A] bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] text-[11px] uppercase tracking-[0.18em] font-medium transition-colors duration-300"
                >
                  <span>SHOP MEN</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.35}
                  />
                </Link>
              </div>
            </FadeInUp>
          </div>

          {/* Minimal Campaign Footnote */}
          <FadeInUp immediate delay={0.48}>
            <div className="pt-6 border-t border-[#E6E6E4] flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#737373]">
              <span>Collection 04 — Lookbook</span>
              <span>3 Boutiques Synced</span>
            </div>
          </FadeInUp>
        </div>

        {/* Right Full-Bleed Campaign Photography Panel (7 Cols) */}
        <div className="lg:col-span-7 relative min-h-[55vh] lg:min-h-[88vh] overflow-hidden bg-[#F4F4F2]">
          <motion.div style={{ y: parallaxY }} className="w-full h-[112%] -mt-[6%]">
            <motion.img
              src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=85"
              alt="STYLESTORE Autumn Winter Lookbook Campaign"
              initial={{ scale: 1.08, opacity: 0 }}
              animate={{ scale: 1.0, opacity: 1 }}
              transition={{ duration: 1.15, ease: LUXURY_EASE }}
              className="w-full h-full object-cover object-[center_20%]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
