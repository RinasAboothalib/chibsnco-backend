import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGalleryItems } from '../lib/remote';

export const GallerySection: React.FC = () => {
  const GALLERY_ITEMS = useGalleryItems();
  const [shown, setShown] = useState(24); // hundreds of photos: load a page at a time
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => {
    setActiveLightboxIndex(index);
  };

  const closeLightbox = () => {
    setActiveLightboxIndex(null);
  };

  const nextImage = () => {
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex + 1) % GALLERY_ITEMS.length);
    }
  };

  const prevImage = () => {
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    }
  };

  const active = activeLightboxIndex === null ? null : GALLERY_ITEMS[activeLightboxIndex];

  // keyboard control, and no page scrolling behind the popup
  useEffect(() => {
    if (activeLightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeLightboxIndex]);

  return (
    <section id="gallery" className="py-20 sm:py-28 bg-[#FAF7F2] border-b border-[#E8E1D7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Motion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#7D2235] block mb-2">
            Visual Archive
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#101B2B] font-normal tracking-tight mb-4">
            The Gallery of Little Stories
          </h2>
          <p className="text-sm sm:text-base text-[#5C6A79] font-light leading-relaxed">
            A visual chronicle of bespoke creations, behind-the-scenes brushwork, and joyful desk companions.
          </p>
        </motion.div>

        {/* Gallery Grid with Matching Equal Sizes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {GALLERY_ITEMS.slice(0, shown).map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
              whileHover={{ y: -4 }}
              onClick={() => openLightbox(idx)}
              className="group relative overflow-hidden rounded-2xl bg-[#EAE2D7] cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 aspect-[4/3] w-full"
            >
              <img
                src={item.image}
                alt={item.title}
                className={`w-full h-full ${item.fit === 'contain' ? 'object-contain' : 'object-cover'} object-center group-hover:scale-106 transition-transform duration-500 ease-out`}
                loading="lazy"
              />

              {/* Subtle dark hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 sm:p-6 text-white">
                <div className="text-[11px] uppercase tracking-wider text-[#E8A598] font-medium mb-1">
                  {item.category}
                </div>
                <h4 className="font-serif text-base sm:text-lg font-medium text-white mb-1 leading-snug">
                  {item.title}
                </h4>
                <p className="text-xs text-[#FAF7F2]/80 font-light line-clamp-1">
                  {item.subtitle}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#FAF7F2] font-medium">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Photo</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        {shown < GALLERY_ITEMS.length && (
          <div className="text-center mt-12">
            <button
              onClick={() => setShown(shown + 24)}
              className="border border-[#101B2B] text-[#101B2B] hover:bg-[#101B2B] hover:text-white text-sm px-6 py-2.5 rounded-md transition-colors cursor-pointer"
            >
              Load more ({GALLERY_ITEMS.length - shown} left)
            </button>
          </div>
        )}
      </div>

      {/* Lightbox: portalled to <body> so the sticky header and section animations can't cover or clip it */}
      {createPortal(
        <AnimatePresence>
          {active && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label={active.title}
              className="fixed inset-0 z-[100] bg-[#101B2B]/95 backdrop-blur-md flex flex-col items-center justify-center gap-4 px-4 pt-20 pb-24 sm:px-24 sm:py-8"
              onClick={closeLightbox}
            >
              <span className="absolute top-7 left-6 text-xs tracking-widest text-white/60">
                {activeLightboxIndex! + 1} / {GALLERY_ITEMS.length}
              </span>
              <button
                autoFocus
                onClick={closeLightbox}
                className="absolute top-5 right-5 p-3 rounded-full bg-white text-[#101B2B] shadow-lg hover:scale-105 transition-transform cursor-pointer"
                aria-label="Close photo"
              >
                <X className="w-5 h-5" />
              </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute bottom-6 left-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 p-3 rounded-full bg-white text-[#101B2B] shadow-lg hover:scale-105 transition-transform cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute bottom-6 right-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 p-3 rounded-full bg-white text-[#101B2B] shadow-lg hover:scale-105 transition-transform cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

              <motion.img
                key={active.id}
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                src={active.image}
                alt={active.title}
                onClick={(e) => e.stopPropagation()}
                className="min-h-0 max-h-full max-w-full object-contain rounded-2xl shadow-2xl"
              />
              <div className="shrink-0 max-w-xl text-center text-white" onClick={(e) => e.stopPropagation()}>
                <span className="text-xs uppercase tracking-widest text-[#E8A598]">{active.category}</span>
                <h3 className="font-serif text-xl sm:text-2xl mt-1">{active.title}</h3>
                <p className="text-xs sm:text-sm text-white/70 mt-1 font-light">{active.subtitle}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};
