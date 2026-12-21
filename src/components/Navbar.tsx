import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Equal, X, ArrowUpRight } from 'lucide-react';
import { BRAND_CONTACTS } from '../data/chibiData';
import { SleighRun } from './SleighRun';
import { BarDecor } from './BarDecor';

export type NavPageId = 'home' | 'about' | 'store' | 'customization' | 'gallery' | 'how-it-works' | 'contact' | 'product' | 'admin';

interface NavbarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  onOrderClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate, onOrderClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    setHidden(false);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
      // away while scrolling down, back on the way up; 6px ignores jitter
      if (Math.abs(window.scrollY - lastY) < 6) return;
      setHidden(window.scrollY > lastY && window.scrollY > 100);
      lastY = window.scrollY;
    };
    handleScroll(); // the page may load or switch already scrolled
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const navLinks: { id: NavPageId; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'store', label: 'Store' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (pageId: string) => {
    setMobileMenuOpen(false);
    onNavigate(pageId);
  };

  const isLightNav = isScrolled || activePage === 'product'; // the product page is white at the top // clear over every page's coloured header, cream once scrolled

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLightNav
          ? 'bg-[#FAF7F2]/95 backdrop-blur-md shadow-xs border-b border-[#E8E1D7]'
          : 'bg-gradient-to-b from-black/25 to-transparent text-white'
      }`}
    >
      {/* shortcut: seasonal text is hard-coded, remove this bar after Christmas */}
      <button
        onClick={() => {
          handleNavClick('home');
          setTimeout(() => document.getElementById('christmas')?.scrollIntoView({ behavior: 'smooth' }), 150);
        }}
        className="relative overflow-hidden block w-full bg-[#F2D675] text-[#101B2B] text-xs sm:text-sm font-medium px-10 sm:px-4 py-4 cursor-pointer"
      >
        <BarDecor />
        <SleighRun />
        <span className="relative [text-shadow:0_0_6px_#F2D675,0_0_3px_#F2D675]">✦ The limited Christmas collection is here. <span className="underline underline-offset-2">Shop now</span></span>
      </button>

      {/* the order page has no menu: its breadcrumb and footer lead back */}
      {/* only the menu row folds away on scroll; the gold bar stays */}
      {activePage !== 'customization' && <div className={`grid transition-all duration-300 focus-within:grid-rows-[1fr] ${hidden && !mobileMenuOpen ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}><div className="overflow-hidden min-h-0"><div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${isLightNav ? 'py-3' : 'py-4'}`}>
        <div className="flex items-center justify-between">
          {/* Zone 1: Brand Logo & Title */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 group transition-transform active:scale-95 cursor-pointer text-left"
          >
            <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden shadow-md ring-2 ring-white/60 transition-transform group-hover:scale-105 shrink-0 bg-[#121844]">
              <img
                src={BRAND_CONTACTS.logo}
                alt="Chibs & Co. Artisan Gifts Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span
              className={`brand-script text-xl sm:text-2xl transition-colors ${
                isLightNav ? 'text-[#101B2B] group-hover:text-[#7D2235]' : 'text-[#FAF7F2] group-hover:text-[#E8A598]'
              }`}
            >
              Chibs &amp;co.
            </span>
          </button>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium tracking-wide">
            {navLinks.map((link, i) => {
              const isActive = activePage === link.id;
              return (
                <motion.button
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.05, duration: 0.3 }}
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`transition-colors relative py-1 cursor-pointer font-sans text-xs xl:text-sm ${
                    isActive
                      ? isLightNav
                        ? 'text-[#7D2235] font-semibold'
                        : 'text-[#E8A598] font-semibold'
                      : isLightNav
                      ? 'text-[#3E4A5B] hover:text-[#101B2B]'
                      : 'text-[#FAF7F2]/85 hover:text-[#FAF7F2]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${
                        isLightNav ? 'bg-[#7D2235]' : 'bg-[#E8A598]'
                      }`}
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* Zone 3: CTA & Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavClick('customization')}
              className={`px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium rounded-full transition-all duration-200 flex items-center gap-1.5 shadow-xs active:scale-95 cursor-pointer ${
                isLightNav
                  ? 'bg-[#7D2235] text-[#FAF7F2] hover:bg-[#661B2B]'
                  : 'bg-[#FAF7F2] text-[#101B2B] hover:bg-white'
              }`}
            >
              <span>Order a Chibi</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg lg:hidden transition-colors focus:outline-none cursor-pointer ${
                isLightNav
                  ? 'text-[#101B2B] hover:bg-[#EAE4DC]'
                  : 'text-[#FAF7F2] hover:bg-white/10'
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Equal className="w-7 h-7" />}
            </button>
          </div>
        </div>
      </div></div></div>}

      {/* Mobile Drawer Menu */}
      {/* reducedMotion="user" drops the movement for people who ask for less of it */}
      <MotionConfig reducedMotion="user">
      <AnimatePresence>
      {mobileMenuOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:hidden absolute inset-x-0 top-full overflow-hidden bg-[#FAF7F2] shadow-xl"
        >
          <div className="py-6 px-6 max-h-[80vh] overflow-y-auto border-b border-[#E8E1D7]">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-left text-base sm:text-lg font-serif py-2 px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-between ${
                    isActive
                      ? 'bg-[#EAE2D7] text-[#7D2235] font-semibold'
                      : 'text-[#101B2B] hover:bg-[#F2ECE4]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-[#7D2235]" />}
                </button>
              );
            })}
            <div className="pt-3 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('customization');
                }}
                className="w-full py-3 bg-[#7D2235] text-[#FAF7F2] rounded-full font-medium text-center text-sm shadow-sm cursor-pointer"
              >
                Order a Custom Chibi
              </button>
              <a
                href={BRAND_CONTACTS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center text-xs text-[#5C6A79] hover:text-[#101B2B] pt-1"
              >
                Instagram: {BRAND_CONTACTS.instagramHandle}
              </a>
            </div>
          </nav>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
      </MotionConfig>
    </header>
  );
};
