import React, { useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { BrandPreloader, PageTransition } from '../common/EkonMotion';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const currentOutlet = useOutlet();
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-[#FFFFFF] transition-colors duration-300">
      <BrandPreloader />
      <Header />
      <CartDrawer />
      <main className={`flex-1 flex flex-col ${isHomePage ? '' : 'pt-[72px] sm:pt-[76px]'}`}>
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            {currentOutlet}
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};
