import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Navbar, NavPageId } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CustomizationPage } from './pages/CustomizationPage';
import { GalleryPage } from './pages/GalleryPage';
import { StorePage } from './pages/StorePage';
import { ProductPage } from './pages/ProductPage';
import { ChristmasPage } from './pages/ChristmasPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ContactPage } from './pages/ContactPage';
import Footer16 from './components/ui/footer-16';
import { StickyMobileBar } from './components/StickyMobileBar';
import { ScrollProgress } from './components/ScrollProgress';
import { Shop } from './components/Shop';
import { Snow } from './components/Snow';
import { IMAGES, ContactSettings, applyContacts } from './data/chibiData';
import { api, json } from './lib/api';

const AdminPage = lazy(() => import('./pages/AdminPage'));

const VALID_PAGES: NavPageId[] = ['home', 'about', 'store', 'customization', 'gallery', 'how-it-works', 'contact', 'product', 'christmas', 'admin'];
const pageFromHash = (): NavPageId => {
  // old #creations links now live on the gallery
  const hash = window.location.hash.replace('#', '').split('/')[0].replace('creations', 'gallery') as NavPageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
};

export default function App() {
  const [activePage, setActivePage] = useState<NavPageId>(pageFromHash);

  // page-view totals for the dashboard
  useEffect(() => {
    if (activePage !== 'admin') api('/api/visits', json('POST', { page: activePage })).catch(() => {});
  }, [activePage]);

  // Re-render with the contact details saved in the dashboard; the built-in ones show until then.
  const [, setContacts] = useState<object>();
  useEffect(() => {
    api<ContactSettings>('/api/settings').then((s) => setContacts({ ...applyContacts(s) })).catch(() => {});
  }, []);

  useEffect(() => {
    const parseHash = () => setActivePage(pageFromHash());
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, []);

  const navigateTo = (page: string) => {
    const pageId = page as NavPageId;
    setActivePage(pageId);
    window.location.hash = `#${pageId}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (activePage === 'admin') {
    return <Suspense fallback={<p className="p-8">Loading…</p>}><AdminPage /></Suspense>;
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E2530] font-sans flex flex-col selection:bg-[#7D2235] selection:text-[#FAF7F2] relative">
      {/* Dim Wooden Doll Image Background for the Full Website */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <img
          src={IMAGES.hero}
          alt=""
          className="w-full h-full object-cover object-center filter blur-[1px] opacity-[0.06] mix-blend-multiply scale-105"
        />
        {/* Soft warm parchment vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F2]/60 via-[#FAF7F2]/80 to-[#FAF7F2]/95" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Scroll Progress Bar at very top */}
        <ScrollProgress />

        {/* Sticky Navigation Header with active page highlight */}
        <Navbar
          activePage={activePage}
          onNavigate={navigateTo}
          onOrderClick={() => navigateTo('customization')}
        />

      {/* Main Page Content */}
      <main className="flex-1">
        {activePage === 'home' && <HomePage onNavigate={navigateTo} />}

        {activePage === 'about' && (
          <AboutPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateContact={() => navigateTo('contact')}
          />
        )}

        {activePage === 'customization' && (
          <CustomizationPage onNavigateHome={() => navigateTo('home')} />
        )}

        {activePage === 'product' && <ProductPage />}

        {activePage === 'christmas' && <ChristmasPage />}

        {activePage === 'store' && (
          <StorePage onNavigateHome={() => navigateTo('home')} onNavigateCustomization={() => navigateTo('customization')} />
        )}
        {activePage === 'gallery' && (
          <GalleryPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateCustomization={() => navigateTo('customization')}
          />
        )}

        {activePage === 'how-it-works' && (
          <HowItWorksPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateCustomization={() => navigateTo('customization')}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage onNavigateHome={() => navigateTo('home')} />
        )}
      </main>

      {/* Footer with page links */}
      <Footer16 onNavigate={navigateTo} />

      {/* Sticky WhatsApp Contact Bar for Mobile */}
      <StickyMobileBar />

      {/* Product details and cart */}
      <Shop />
      <Snow />
      </div>
    </div>
  );
}
