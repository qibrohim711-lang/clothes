import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import { branchesAPI, settingsAPI } from '../../services/api';
import { Branch, StoreSettings } from '../../types';

export const Footer: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [storeInfo, setStoreInfo] = useState<StoreSettings | null>(null);

  useEffect(() => {
    let isMounted = true;
    branchesAPI.getAll().then((data) => {
      if (isMounted && data) {
        setBranches(data);
      }
    }).catch(() => {});
    settingsAPI.get().then((res) => {
      if (isMounted && res.settings) {
        setStoreInfo(res.settings);
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);
  return (
    <footer className="bg-[#111111] text-[#FFFFFF] border-t border-black">
      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Manifesto & Social */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="font-serif text-2xl tracking-[0.25em] font-bold text-white">
                STYLESTORE
              </span>
              <span className="text-[8px] tracking-[0.35em] text-[#C5A46D] uppercase font-light block">
                HAUTE COUTURE & RETAIL
              </span>
            </Link>

            <p className="text-xs text-stone-400 leading-relaxed font-light">
              Minimalist architectural tailoring crafted with noble European wools, Mongolian cashmere, and Tuscan leather.
            </p>

            {/* Social Media Links */}
            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#C5A46D] block mb-2">
                Follow The Atelier
              </span>
              <div className="flex items-center gap-3 text-stone-400">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 border border-stone-800 hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 border border-stone-800 hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  aria-label="Twitter / X"
                >
                  <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 border border-stone-800 hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                    <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.667 5H18V0h-3.808C10.596 0 9 1.583 9 4.615V8z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
              Client Care & Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                <span>{storeInfo?.phone || '+998 71 200 11 22'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                <span>{storeInfo?.email || 'concierge@stylestore.uz'}</span>
              </li>
              <li className="pt-1 text-[11px] text-stone-500">
                Customer Concierge operates Monday through Saturday, 10:00 - 20:00 EST.
              </li>
            </ul>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-xs text-white hover:text-[#C5A46D] font-medium transition-colors"
              >
                <span>Book In-Store Fitting</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Store Branch Addresses & Working Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
              Flagship Boutiques
            </h4>
            <div className="space-y-3 text-xs text-stone-400">
              {branches.map((b) => (
                <div key={b._id} className="border-l-2 border-stone-800 pl-2.5 space-y-0.5">
                  <div className="text-white font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#C5A46D]" />
                    <span>{b.name}</span>
                  </div>
                  <p className="text-[11px] text-stone-400">{b.address}</p>
                  <p className="text-[10px] text-stone-500">{b.workingHours}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Navigation & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
              Navigation & Policies
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <Link to="/catalog" className="hover:text-white transition-colors">
                  Complete Catalog
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Our House & Sourcing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Store Locator & Concierge
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-white transition-colors">
                  Wishlist Archive
                </Link>
              </li>
              <li>
                <a href="#terms" className="hover:text-white transition-colors">
                  Terms of Use & Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="mt-14 pt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            © {new Date().getFullYear()} STYLESTORE Atelier Ltd. All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <a href="#terms" className="hover:text-stone-300 transition-colors">
              Terms of Use
            </a>
            <span>•</span>
            <a href="#privacy" className="hover:text-stone-300 transition-colors">
              Privacy Notice
            </a>
            <span>•</span>
            <span className="text-[#C5A46D]">Luxury Retail Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
