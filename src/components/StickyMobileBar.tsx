import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Send } from 'lucide-react';
import { BRAND_CONTACTS } from '../data/chibiData';
import { logMessage } from '../lib/api';
import { WhatsAppIcon } from './ui/WhatsAppIcon';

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
        <WhatsAppIcon />
        Let’s talk
      </button>
    </div>
  );
};
