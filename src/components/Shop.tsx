import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { sendCart, setQty, showCart, useCart } from '../lib/cart';

// Native <dialog> gives focus trapping, Escape and the backdrop for free.
const Dialog: React.FC<{ label: string; onClose: () => void; className: string; children: React.ReactNode }> = ({ label, onClose, className, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`p-0 bg-white text-[#101B2B] backdrop:bg-[#101B2B]/70 ${className}`}
    >
      {children}
    </dialog>
  );
};

const step = 'w-9 h-9 flex items-center justify-center rounded-md border border-[#E8E1D7] hover:bg-[#F4EFEA] cursor-pointer';
const primary = 'w-full bg-[#7D2235] hover:bg-[#661B2B] text-white text-sm font-medium py-3 rounded-md cursor-pointer';
const field = 'w-full border border-[#E8E1D7] rounded-md px-3 py-2 text-sm';

const Quantity: React.FC<{ value: number; onChange: (n: number) => void; name: string }> = ({ value, onChange, name }) => (
  <div className="flex items-center gap-2">
    <button type="button" className={step} onClick={() => onChange(value - 1)} aria-label={`One less ${name}`}><Minus className="w-4 h-4" /></button>
    <span className="w-6 text-center text-sm" aria-live="polite">{value}</span>
    <button type="button" className={step} onClick={() => onChange(value + 1)} aria-label={`One more ${name}`}><Plus className="w-4 h-4" /></button>
  </div>
);

export const Shop: React.FC = () => {
  const { lines, open } = useCart();
  const [customer, setCustomer] = useState('');
  const count = lines.reduce((n, l) => n + l.qty, 0);

  return (
    <>
      {count > 0 && (
        <button onClick={() => showCart(true)} className="fixed z-40 left-4 bottom-24 sm:bottom-6 flex items-center gap-2 bg-[#101B2B] text-white text-sm font-medium px-5 py-3 rounded-full shadow-xl cursor-pointer">
          <ShoppingBag className="w-4 h-4" /> Cart ({count})
        </button>
      )}

      {open && (
        <Dialog label="Your cart" onClose={() => showCart(false)} className="ml-auto mr-0 my-0 h-dvh max-h-dvh w-[min(26rem,100vw)]">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[#E8E1D7]">
              <h2 className="text-xl">Your cart ({count})</h2>
              <button onClick={() => showCart(false)} aria-label="Close cart" className="p-2 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            {lines.length === 0 ? (
              <p className="p-5 text-sm text-[#5C6A79]">Your cart is empty.</p>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto divide-y divide-[#F2ECE4] px-5">
                  {lines.map((line) => (
                    <li key={line.name + line.note} className="flex gap-3 py-4">
                      <img src={line.image} alt="" className="w-20 h-20 rounded-md object-contain bg-[#F4EFEA] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{line.name}</p>
                        {line.note && <p className="text-xs text-[#5C6A79] break-words">{line.note}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <Quantity value={line.qty} name={line.name} onChange={(n) => setQty(line, n)} />
                          <button onClick={() => setQty(line, 0)} aria-label={`Remove ${line.name}`} className="p-2 cursor-pointer text-[#7D2235]"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="p-5 border-t border-[#E8E1D7] space-y-3">
                  <label className="block text-sm">
                    <span className="block mb-1">Your name (optional)</span>
                    <input value={customer} onChange={(e) => setCustomer(e.target.value)} maxLength={100} autoComplete="name" className={field} />
                  </label>
                  <button className={primary} onClick={() => sendCart(customer.trim())}>Send order on WhatsApp</button>
                  <p className="text-xs text-[#5C6A79]">We confirm price and delivery on WhatsApp. Press send there to place your order.</p>
                </div>
              </>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
};
