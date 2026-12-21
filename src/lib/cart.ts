import { useSyncExternalStore } from 'react';
import { BRAND_CONTACTS, CreationItem } from '../data/chibiData';
import { logMessage } from './api';

// Products are matched by name: fallback ids are only positions in a list.
export type CartLine = { name: string; image: string; categoryLabel: string; qty: number; note: string };
type State = { lines: CartLine[]; open: boolean };

const KEY = 'chibs-cart';
const load = (): CartLine[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((l) => typeof l?.name === 'string' && l.qty > 0) : [];
  } catch {
    return []; // storage blocked or damaged: start empty
  }
};

let state: State = { lines: load(), open: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  if (next.lines) try { localStorage.setItem(KEY, JSON.stringify(state.lines)); } catch { /* cart lasts until reload */ }
  listeners.forEach((l) => l());
};

export const useCart = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => state);
export const productSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const showProduct = (item: CreationItem) => {
  window.location.hash = `#product/${productSlug(item.name)}`;
  window.scrollTo({ top: 0, behavior: 'instant' }); // also from one product to the next
};
export const showCart = (open: boolean) => set({ open });

export const addToCart = (item: CreationItem, qty = 1, note = '') => {
  const same = state.lines.find((l) => l.name === item.name && l.note === note);
  const line = { name: item.name, image: item.image, categoryLabel: item.categoryLabel, qty, note };
  set({ lines: same ? state.lines.map((l) => (l === same ? { ...l, qty: Math.min(99, l.qty + qty) } : l)) : [...state.lines, line] });
};
export const setQty = (line: CartLine, qty: number) =>
  set({ lines: qty < 1 ? state.lines.filter((l) => l !== line) : state.lines.map((l) => (l === line ? { ...l, qty: Math.min(99, qty) } : l)) });

export const sendCart = (customer: string) => {
  const text = [
    'Hi Chibs & Co.! I would like to order:',
    '',
    ...state.lines.flatMap((l) => [
      `• ${l.qty} x *${l.name}* (${l.categoryLabel})`,
      ...(l.note ? [`  Note: ${l.note}`] : []),
      `  Photo: ${new URL(l.image, window.location.origin).href}`,
    ]),
    ...(customer ? ['', `Name: ${customer}`] : []),
    '',
    'Please confirm the price and delivery.',
  ].join('\n');
  window.open(`https://wa.me/${BRAND_CONTACTS.whatsappRaw}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  logMessage('whatsapp', text.slice(0, 2000), customer); // the server keeps up to 2000 characters
};
