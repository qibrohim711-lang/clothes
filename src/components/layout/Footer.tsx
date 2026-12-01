import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { branchesAPI, settingsAPI } from '../../services/api';
import { Branch, StoreSettings } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { EditorialLink, InfiniteMarquee, LiveClock } from '../common/EkonMotion';

export const Footer: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [storeInfo, setStoreInfo] = useState<StoreSettings | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const { showToast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data) setBranches(data);
      })
      .catch(() => {});
    settingsAPI
      .get()
      .then((res) => {
        if (isMounted && res.settings) setStoreInfo(res.settings);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast({
      type: 'success',
      title: 'Private Dispatch Confirmed',
      message: `${newsletterEmail.trim()} registered for seasonal collection releases.`,
    });
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] border-t border-black/[0.12] dark:border-white/[0.14] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20">
        {/* Ekon-Style Editorial CTA Banner */}
        <div className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.1] dark:border-white/[0.14] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
              {t.footer.ctaEyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-[-0.03em] leading-[1.08]">
              {t.footer.ctaTitle}
            </h2>
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-lg bg-[#0A0A0A] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#050505] text-[11px] font-bold uppercase tracking-[0.18em] hover:opacity-85 transition-opacity shrink-0 self-start lg:self-auto"
          >
            <span>{t.footer.ctaButton}</span>
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 border-t border-b border-black/[0.12] dark:border-white/[0.14]">
          {/* Col 1: Newsletter */}
          <div className="lg:col-span-4 py-12 lg:pr-10 lg:border-r border-b lg:border-b-0 border-black/[0.12] dark:border-white/[0.14] flex flex-col justify-between space-y-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-3">
                {t.footer.privateClienteling}
              </span>
              <p className="text-sm font-light leading-relaxed text-[#6E6E6E] dark:text-[#8E8E8E] max-w-xs">
                {t.footer.newsletterDesc}
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="pt-2">
              <div className="flex items-center gap-2 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-[#F2F2F0] dark:bg-[#111111] px-3.5 py-2.5 focus-within:border-[#0A0A0A] dark:focus-within:border-white transition-colors">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={t.footer.newsletterPlaceholder}
                  className="w-full bg-transparent text-[11px] uppercase tracking-[0.14em] placeholder:text-[#6E6E6E] dark:placeholder:text-[#8E8E8E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 transition-opacity shrink-0"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </form>
          </div>

          {/* Col 2: Flagship Salons */}
          <div className="lg:col-span-4 py-12 lg:px-10 lg:border-r border-b lg:border-b-0 border-black/[0.12] dark:border-white/[0.14] space-y-5">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
              {t.footer.flagshipBoutiques}
            </span>
            <div className="space-y-4">
              {branches.map((b) => (
                <div key={b._id} className="text-xs space-y-0.5">
                  <p className="font-medium">{b.name}</p>
                  <p className="text-[#6E6E6E] dark:text-[#8E8E8E] font-light">{b.address}</p>
                  <p className="text-[11px] text-[#6E6E6E] dark:text-[#8E8E8E]">{b.workingHours}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Col 3: Navigation & Client Care */}
          <div className="lg:col-span-4 py-12 lg:pl-10 grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
                {t.footer.directory}
              </span>
              <ul className="space-y-2.5 text-[11px] uppercase tracking-[0.16em]">
                <li>
                  <EditorialLink to="/">{t.nav.home}</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/catalog?gender=Women">{t.nav.women}</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/catalog?gender=Men">{t.nav.men}</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/about">{t.nav.about}</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/contact">{t.nav.contact}</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/profile">{t.footer.clientPortal}</EditorialLink>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block">
                {t.footer.concierge}
              </span>
              <div className="space-y-2 text-xs font-light">
                <p>{storeInfo?.phone || '+998 71 200 11 22'}</p>
                <p className="break-all text-[#6E6E6E] dark:text-[#8E8E8E]">
                  {storeInfo?.email || 'concierge@stylestore.uz'}
                </p>
                <div className="pt-3 space-y-2 text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] dark:text-[#8E8E8E]">
                  <Link to="/orders" className="block hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
                    {t.footer.orderTracking}
                  </Link>
                  <Link to="/favorites" className="block hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
                    {t.footer.wishlistArchive}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar with Copyright + LiveClock */}
        <div className="py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E]">
          <span>© {new Date().getFullYear()} STYLESTORE® ATELIER</span>
          <div className="flex items-center gap-3 font-medium text-[#0A0A0A] dark:text-white">
            <span>{t.hero.metaLocation}</span>
            <span className="opacity-30">•</span>
            <LiveClock />
          </div>
          <div className="flex items-center gap-6">
            <a href="#terms" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
              {t.footer.terms}
            </a>
            <a href="#privacy" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
              {t.footer.privacy}
            </a>
          </div>
        </div>
      </div>

      {/* Giant Architectural Marquee */}
      <div className="border-t border-black/[0.12] dark:border-white/[0.14] py-6 sm:py-8">
        <InfiniteMarquee
          text={t.footer.marqueeText}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.03em] text-[#0A0A0A]/15 dark:text-white/15"
        />
      </div>
    </footer>
  );
};
