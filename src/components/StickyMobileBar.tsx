import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Send } from 'lucide-react';
import { BRAND_CONTACTS } from '../data/chibiData';
import { logMessage } from '../lib/api';

const MESSAGES = [
  'Hi! I would like to order a custom chibi.',
  'Could you share your prices and delivery time?',
  'I need chibis for a wedding or gift.',
  'Hello! I have a question.',
];

export const StickyMobileBar: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-lets-talk]')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div data-lets-talk>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="fixed z-50 right-4 bottom-24 w-72 max-w-[calc(100vw-2rem)] origin-bottom-right rounded-2xl bg-white p-3 shadow-2xl border border-[#E8E1D7]"
          >
            <p className="px-2 pb-2 text-sm text-[#101B2B] font-medium">Hi! How can we help?</p>
            {MESSAGES.map((message) => (
              <a
                key={message}
                href={`https://wa.me/${BRAND_CONTACTS.whatsappRaw}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="block mt-1.5 rounded-xl bg-[#F0FDF4] px-3 py-2 text-sm text-[#101B2B] hover:bg-[#DCFCE7] transition-colors"
              >
                {message}
              </a>
            ))}
            <form
              className="mt-2 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const text = String(new FormData(e.currentTarget).get('message')).trim();
                if (!text) return;
                window.open(`https://wa.me/${BRAND_CONTACTS.whatsappRaw}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
                logMessage('whatsapp', text);
                setOpen(false);
              }}
            >
              <input
                name="message"
                maxLength={2000}
                aria-label="Your message"
                placeholder="Type your message…"
                autoComplete="off"
                className="min-w-0 flex-1 rounded-full border border-[#E8E1D7] bg-[#FAF7F2] px-4 py-2.5 text-base text-[#101B2B] outline-none focus:border-[#15803d]"
              />
              <button
                type="submit"
                aria-label="Send on WhatsApp"
                className="shrink-0 w-11 h-11 rounded-full bg-[#15803d] hover:bg-[#166534] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" className="lets-talk" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.886-9.888 9.886m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
        Let’s talk
      </button>
    </div>
  );
};
