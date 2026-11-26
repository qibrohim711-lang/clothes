import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { branchesAPI, settingsAPI } from '../../services/api';
import { Branch, StoreSettings } from '../../types';
import { useToast } from '../../context/ToastContext';
import { EditorialLink } from '../common/MotionPrimitives';

export const Footer: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [storeInfo, setStoreInfo] = useState<StoreSettings | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    let isMounted = true;
    branchesAPI.getAll().then((data) => {
      if (isMounted && data) setBranches(data);
    }).catch(() => {});
    settingsAPI.get().then((res) => {
      if (isMounted && res.settings) setStoreInfo(res.settings);
    }).catch(() => {});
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
    <footer className="bg-[#FFFFFF] text-[#1A1A1A] border-t border-[#E6E6E4]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Top Architectural 1px Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 border-b border-[#E6E6E4]">
          {/* Col 1: Newsletter */}
          <div className="lg:col-span-4 py-12 lg:pr-10 lg:border-r border-b lg:border-b-0 border-[#E6E6E4] flex flex-col justify-between space-y-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block mb-3">
                Private Clienteling
              </span>
              <p className="text-sm font-light leading-relaxed text-[#1A1A1A] max-w-xs">
                Receive priority access to seasonal lookbooks, private archive editions, and boutique events.
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="pt-2">
              <div className="flex items-center border-b border-[#0A0A0A] pb-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="ENTER EMAIL ADDRESS"
                  className="w-full bg-transparent text-[11px] uppercase tracking-[0.16em] text-[#0A0A0A] placeholder:text-[#737373] focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1 text-[#0A0A0A] hover:translate-x-1 transition-transform"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.35} />
                </button>
              </div>
            </form>
          </div>

          {/* Col 2: Flagship Salons */}
          <div className="lg:col-span-4 py-12 lg:px-10 lg:border-r border-b lg:border-b-0 border-[#E6E6E4] space-y-5">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block">
              Flagship Boutiques
            </span>
            <div className="space-y-4">
              {branches.map((b) => (
                <div key={b._id} className="text-xs space-y-0.5">
                  <p className="font-medium text-[#0A0A0A]">{b.name}</p>
                  <p className="text-[#737373] font-light">{b.address}</p>
                  <p className="text-[11px] text-[#737373]">{b.workingHours}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Col 3: Navigation & Client Care */}
          <div className="lg:col-span-4 py-12 lg:pl-10 grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block">
                Directory
              </span>
              <ul className="space-y-2.5 text-[11px] uppercase tracking-[0.16em]">
                <li>
                  <EditorialLink to="/catalog?gender=Women">Women</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/catalog?gender=Men">Men</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/about">About</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/contact">Contact</EditorialLink>
                </li>
                <li>
                  <EditorialLink to="/profile">Client Portal</EditorialLink>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#737373] block">
                Concierge
              </span>
              <div className="space-y-2 text-xs font-light text-[#1A1A1A]">
                <p>{storeInfo?.phone || '+998 71 200 11 22'}</p>
                <p className="break-all">{storeInfo?.email || 'concierge@stylestore.uz'}</p>
                <div className="pt-3 space-y-2 text-[11px] uppercase tracking-[0.14em] text-[#737373]">
                  <Link to="/orders" className="block hover:text-[#0A0A0A]">
                    Order Tracking
                  </Link>
                  <Link to="/favorites" className="block hover:text-[#0A0A0A]">
                    Wishlist Archive
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Oversized Subtle Display Wordmark */}
        <div className="pt-8 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-[0.18em] text-[#737373]">
          <span>© {new Date().getFullYear()} STYLESTORE ATELIER</span>
          <div className="flex items-center gap-6">
            <a href="#terms" className="hover:text-[#0A0A0A] transition-colors">
              Terms
            </a>
            <a href="#privacy" className="hover:text-[#0A0A0A] transition-colors">
              Privacy
            </a>
          </div>
        </div>

        <div className="overflow-hidden pt-4 pb-6 select-none">
          <div className="text-[13vw] sm:text-[11vw] xl:text-[148px] leading-[0.82] font-light tracking-[0.12em] uppercase text-[#0A0A0A]/90 text-center">
            STYLESTORE
          </div>
        </div>
      </div>
    </footer>
  );
};
