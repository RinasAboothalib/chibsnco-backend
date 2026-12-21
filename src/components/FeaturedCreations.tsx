import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CreationItem } from '../data/chibiData';
import { useCreations } from '../lib/remote';
import { addToCart, showProduct } from '../lib/cart';

const HELD_BACK = 10; // how many of the oldest wait behind the button

// position, size and delay of the twinkling stars on the Christmas band
const STARS = [
  ['6%', '8%', 'text-xl', '0s'], ['14%', '82%', 'text-sm', '0.6s'], ['38%', '3%', 'text-sm', '1.1s'],
  ['52%', '95%', 'text-2xl', '0.3s'], ['78%', '6%', 'text-lg', '0.9s'], ['90%', '74%', 'text-sm', '1.4s'],
  ['4%', '56%', 'text-base', '1.7s'], ['94%', '34%', 'text-xl', '0.4s'],
];

export const Tile: React.FC<{ item: CreationItem; light?: boolean }> = ({ item, light }) => (
  <li className="group relative flex flex-col text-center">
    <div className="aspect-square min-h-0 shrink-0 overflow-hidden rounded-lg bg-[#F4EFEA] mb-3 shadow-sm">
      <img
        src={item.image}
        alt={item.name}
        className={`w-full h-full ${item.fit ? 'object-contain' : 'object-cover'} group-hover:scale-105 transition-transform duration-500`}
        loading="lazy"
      />
    </div>
    <h3 className={`text-sm sm:text-base mb-3 ${light ? 'text-white' : 'text-[#101B2B]'}`}>
      <button onClick={() => showProduct(item)} className="cursor-pointer after:absolute after:inset-0">{item.name}</button>
    </h3>
    <button
      onClick={() => addToCart(item)}
      className={`relative z-10 mt-auto self-center text-xs sm:text-sm px-5 py-2 rounded-md border transition-colors cursor-pointer ${
        light
          ? 'bg-white border-white text-[#7D2235] hover:bg-[#F2D675] hover:border-[#F2D675] hover:text-[#101B2B]'
          : 'border-[#101B2B] text-[#101B2B] hover:bg-[#101B2B] hover:text-white'
      }`}
    >
      Add to cart
    </button>
  </li>
);

const outlineButton = 'border border-[#101B2B] text-[#101B2B] hover:bg-[#101B2B] hover:text-white text-sm px-6 py-2.5 rounded-md transition-colors cursor-pointer';

export const ChristmasBand: React.FC<{ items: CreationItem[]; page?: boolean }> = ({ items, page }) => {
  const Heading = page ? 'h1' : 'h2';
  return (
    <section className={`relative overflow-hidden bg-[#7D2235] px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20 ${page ? 'pt-40 min-h-screen' : 'pt-14 sm:pt-20'}`}>
      {STARS.map(([left, top, size, delay]) => (
        <span key={left} aria-hidden="true" style={{ left, top, animationDelay: delay }} className={`absolute text-[#F2D675] motion-safe:animate-pulse pointer-events-none ${size}`}>✦</span>
      ))}
      <div className="relative max-w-7xl mx-auto">
        <div className="text-center text-white mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-[#F2D675] mb-3">Limited, only a few made</p>
          <Heading className="text-3xl sm:text-5xl tracking-tight mb-3">The Christmas Collection</Heading>
          <p className="text-sm sm:text-base font-light text-white/90 max-w-xl mx-auto">
            Little Santas, elves and ornaments, painted by hand to finish your gift list.
          </p>
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 max-w-5xl mx-auto">
          {items.map((item) => <Tile key={item.id} item={item} light />)}
        </ul>
      </div>
    </section>
  );
};

export const FeaturedCreations: React.FC = () => {
  const creations = useCreations();
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'christmas', label: 'Christmas' },
    { id: 'weddings', label: 'Weddings' },
    { id: 'graduation', label: 'Graduation' },
    { id: 'couples', label: 'Couples' },
    { id: 'families', label: 'Families' },
    { id: 'pets', label: 'Pets' },
    { id: 'gifts', label: 'Gift Sets' },
  ];

  const christmas = creations.filter((item) => item.category === 'christmas');
  const newest = creations.filter((item) => item.category !== 'christmas').slice(0, 4);
  const filtered = selectedFilter === 'all'
    ? creations
    : creations.filter((item) => item.category === selectedFilter);
  const visible = selectedFilter === 'all' && !showAll ? filtered.slice(0, -HELD_BACK) : filtered;

  return (
    <div id="creations" className="bg-white border-b border-[#E8E1D7]">
      {christmas.length > 0 && <ChristmasBand items={christmas} />}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <h2 className="text-2xl sm:text-3xl tracking-tight text-center text-[#101B2B] mb-8">New arrivals</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-8">
          {newest.map((item) => <Tile key={item.id} item={item} />)}
        </ul>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h2 className="text-2xl sm:text-3xl tracking-tight text-center text-[#101B2B] mb-6">Shop all gifts</h2>
        <div className="flex gap-6 overflow-x-auto no-scrollbar mb-10 lg:justify-center">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              aria-pressed={selectedFilter === tab.id}
              className={`pb-2 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                selectedFilter === tab.id
                  ? 'border-[#7D2235] text-[#101B2B] font-medium'
                  : 'border-transparent text-[#5C6A79] hover:text-[#101B2B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-8">
          {visible.map((item) => <Tile key={item.id} item={item} />)}
        </ul>
        {visible.length < filtered.length && (
          <div className="text-center mt-12">
            <button onClick={() => setShowAll(true)} className={`${outlineButton} inline-flex items-center gap-2`}>
              View {filtered.length - visible.length} more products <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
