import React, { useEffect, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { CreationItem, PRICE_LABEL } from '../data/chibiData';
import { useCreations } from '../lib/remote';
import { addToCart, productSlug, showCart, showProduct } from '../lib/cart';
import { orderOnWhatsApp } from '../lib/order';

const slugFromHash = () => window.location.hash.split('/')[1] ?? '';

const Details: React.FC<{ item: CreationItem }> = ({ item }) => {
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const photos = [item.image, ...(item.images ?? [])];
  const [shown, setShown] = useState(0);
  return (
    <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-start">
      <div className="md:sticky md:top-32">
        <img src={photos[shown]} alt={item.name} className="w-full max-h-[70vh] object-contain rounded-lg" />
        {photos.length > 1 && (
          <ul className="flex gap-2 mt-3 overflow-x-auto">
            {photos.map((src, i) => (
              <li key={src} className="shrink-0">
                <button onClick={() => setShown(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === shown} className={`block w-16 h-16 rounded-md overflow-hidden border-2 cursor-pointer ${i === shown ? 'border-[#7D2235]' : 'border-transparent'}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="w-full max-w-md md:justify-self-center">
        <p className="text-sm text-[#5C6A79] mb-2">by <span className="underline underline-offset-2">Chibs &amp; Co.</span></p>
        <h1 className="text-2xl sm:text-3xl mb-1">{item.name}</h1>
        <p className="text-3xl mb-8">{PRICE_LABEL}</p>

        <label className="block border border-[#D5CCBF] rounded-md px-4 pt-2 pb-1 mb-4">
          <span className="block text-xs text-[#7A8796]">Quantity</span>
          <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full bg-transparent py-1 cursor-pointer">
            {Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>

        <label className="block text-sm mb-4">
          <span className="block mb-1">Special request (optional)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} placeholder="Names, colours, date needed" className="w-full border border-[#D5CCBF] rounded-md px-3 py-2" />
        </label>

        <button
          onClick={() => { addToCart(item, qty, note.trim()); showCart(true); }}
          className="w-full border border-[#D5CCBF] text-[#7D2235] hover:border-[#7D2235] py-3 rounded-md mb-4 cursor-pointer"
        >
          Add to Cart
        </button>
        <button onClick={() => orderOnWhatsApp(item)} className="w-full bg-[#15803d] hover:bg-[#166534] text-white font-medium py-3 rounded-md cursor-pointer">
          Buy now on WhatsApp
        </button>

        <div className="flex gap-3 mt-8">
          <Check className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p>Hand-painted to order</p>
            <p className="text-sm text-[#5C6A79]">We confirm delivery and payment with you on WhatsApp.</p>
          </div>
        </div>

        <p className="mt-8 leading-relaxed">{item.description}</p>
        <p className="mt-3 text-sm text-[#5C6A79]">Category: {item.categoryLabel}</p>
      </div>
    </div>
  );
};

export const ProductPage: React.FC = () => {
  const creations = useCreations();
  const [slug, setSlug] = useState(slugFromHash);
  useEffect(() => {
    const read = () => setSlug(slugFromHash());
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const item = creations.find((c) => productSlug(c.name) === slug);
  // same category first, then the newest of the rest, so the row is always full
  const similar = item
    ? [...creations.filter((c) => c.category === item.category), ...creations.filter((c) => c.category !== item.category)]
      .filter((c) => c.name !== item.name).slice(0, 5)
    : [];

  return (
    <div className="bg-white pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm mb-6">
          <a href="#home" className="hover:underline">Home</a>
          <ChevronRight className="w-4 h-4 text-[#7A8796]" aria-hidden="true" />
          <a href="#store" className="hover:underline">Store</a>
          {item && <><ChevronRight className="w-4 h-4 text-[#7A8796]" aria-hidden="true" /><span aria-current="page">{item.name}</span></>}
        </nav>
        {item ? <Details key={item.name} item={item} /> : creations.length === 0 ? <p className="py-16 text-center">Loading…</p> : <p className="py-16 text-center">This product is not available. <a href="#store" className="underline">See all products</a></p>}
        {similar.length > 0 && (
          <section className="mt-16 sm:mt-24 border-t border-[#E8E1D7] pt-10">
            <h2 className="text-2xl sm:text-3xl tracking-tight text-center mb-8">You may also like</h2>
            {/* one row: five across on wide screens, swipe sideways on narrow ones */}
            <ul className="flex gap-4 sm:gap-6 overflow-x-auto snap-x pb-2">
              {similar.map((c) => (
                <li key={c.id} className="shrink-0 w-36 sm:w-44 md:w-auto md:flex-1 md:min-w-0 snap-start">
                  <button onClick={() => showProduct(c)} className="group block w-full text-center cursor-pointer">
                    <span className="block aspect-square overflow-hidden mb-3">
                      <img src={c.image} alt="" loading="lazy" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                    </span>
                    <span className="block text-sm group-hover:underline underline-offset-2">{c.name}</span>
                    <span className="block text-base mt-2">{PRICE_LABEL}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
