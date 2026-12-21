import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Message } from './MessagesTab';
import { Order, day } from './orders';
import { OnError, errorText } from './useAdminList';
import { btn, card, muted } from './ui';

type Visits = Record<string, Record<string, number>>; // { '2026-12-15': { home: 3 } }

const PAGES: Record<string, string> = {
  home: 'Home', about: 'About', customization: 'Custom Order', store: 'Store', gallery: 'Gallery', 'how-it-works': 'How It Works', contact: 'Contact', product: 'Product pages', christmas: 'Christmas',
};
const rupees = (n: number) => `Rs. ${n.toLocaleString('en-US')}`;
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const tally = (names: string[]) => names.reduce<Record<string, number>>((t, n) => ({ ...t, [n]: (t[n] ?? 0) + 1 }), {});

const DailyBars: React.FC<{ title: string; unit: string; dates: Date[]; counts: number[] }> = ({ title, unit, dates, counts }) => {
  const top = Math.max(4, Math.ceil(Math.max(...counts) / 2) * 2);
  const last = dates.length - 1;
  const month = dates.length > 7;
  return (
    <section className={card}>
      <h3 className="font-medium">{title}</h3>
      <div className="relative mt-6 mb-6 ml-8 h-40">
        {[top, top / 2, 0].map((t) => (
          <div key={t} className="absolute inset-x-0 border-t border-[#EFEAE2]" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className={`absolute right-full mr-2 -translate-y-1/2 text-xs ${muted}`}>{t}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex">
          {dates.map((d, i) => (
            <div
              key={i} tabIndex={0} role="img"
              aria-label={`${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}: ${counts[i]} ${unit}`}
              className="group relative flex flex-1 items-end justify-center outline-none"
            >
              <span
                className={`${month ? 'w-1.5' : 'w-2.5'} max-w-[70%] rounded-t-sm group-hover:opacity-70 group-focus-visible:opacity-70 ${i === last ? 'bg-[#7D2235]' : 'bg-[#101B2B]'}`}
                style={{ height: `${(counts[i] / top) * 100}%` }}
              />
              <span
                className={`pointer-events-none absolute z-10 mb-2 hidden whitespace-nowrap rounded-md bg-[#101B2B] px-2.5 py-1.5 text-xs text-white group-hover:block group-focus-visible:block ${i < dates.length / 4 ? 'left-0' : i > (dates.length * 3) / 4 ? 'right-0' : ''}`}
                style={{ bottom: `${(counts[i] / top) * 100}%` }}
              >
                {d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: {counts[i]} {unit}
              </span>
              {(!month || (last - i) % 7 === 0) && (
                <span className={`absolute -bottom-6 whitespace-nowrap text-xs ${i === last ? 'font-semibold' : muted}`}>
                  {i === last ? 'Today' : d.toLocaleDateString('en-GB', month ? { day: 'numeric', month: 'short' } : { weekday: 'short' })}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Ranking: React.FC<{ title: string; counts: Record<string, number>; empty: string }> = ({ title, counts, empty }) => {
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return (
    <section className={card}>
      <h3 className="font-medium mb-3">{title}</h3>
      <ol className="space-y-3 text-sm">
        {rows.map(([name, n]) => (
          <li key={name}>
            <span className="flex justify-between gap-3"><span className="truncate">{name}</span><span className="font-medium">{n}</span></span>
            <span className="mt-1 block h-1.5 rounded-full bg-[#F6F1EA]"><span className="block h-full rounded-full bg-[#7D2235]" style={{ width: `${(n / rows[0][1]) * 100}%` }} /></span>
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p className={`text-sm ${muted}`}>{empty}</p>}
    </section>
  );
};

export const Analytics: React.FC<{ orders: Order[]; messages: Message[]; onError: OnError }> = ({ orders, messages, onError }) => {
  const [range, setRange] = useState(7);
  const [visits, setVisits] = useState<Visits>({});
  useEffect(() => {
    api<Visits>('/api/admin/visits').then(setVisits).catch((e) => onError(errorText(e)));
  }, []);

  const kept = orders.filter((o) => o.status !== 'cancelled');
  const received = (x: { created_at: string }) => day(new Date(x.created_at));
  const period = (from: number) => {
    const dates = Array.from({ length: range }, (_, i) => daysAgo(from + range - 1 - i));
    const keys = dates.map((d) => day(d));
    const inside = new Set(keys);
    const made = kept.filter((o) => inside.has(received(o)));
    return {
      dates, made,
      pages: keys.map((k) => visits[k] ?? {}),
      views: keys.map((k) => sum(Object.values(visits[k] ?? {}))),
      ordersPerDay: keys.map((k) => made.filter((o) => received(o) === k).length),
      messages: messages.filter((m) => inside.has(received(m))).length,
      value: sum(made.map((o) => o.price ?? 0)),
    };
  };
  const now = period(0);
  const before = period(range);

  const pages: Record<string, number> = {};
  for (const p of now.pages) for (const [id, n] of Object.entries(p)) pages[PAGES[id]] = (pages[PAGES[id]] ?? 0) + n;

  const plain = (n: number) => n.toLocaleString('en-US');
  const tiles = [
    { label: 'Page views', value: sum(now.views), was: sum(before.views), show: plain },
    { label: 'Orders', value: now.made.length, was: before.made.length, show: plain },
    { label: 'Order value', value: now.value, was: before.value, show: rupees },
    { label: 'Messages', value: now.messages, was: before.messages, show: plain },
  ];

  return (
    <section>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <h2 className="mr-auto text-lg font-medium">Analytics</h2>
        {[7, 30].map((n) => (
          <button key={n} onClick={() => setRange(n)} aria-pressed={range === n} className={`${btn} !py-1.5 ${range === n ? '!bg-[#101B2B] !text-white' : ''}`}>{n} days</button>
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => (
          <div key={t.label} className={card}>
            <p className={`text-xs ${muted}`}>{t.label}</p>
            <p className="mt-1 text-2xl font-medium tracking-tight">{t.show(t.value)}</p>
            <p className={`mt-1 text-xs ${muted}`}>{t.show(t.was)} in the {range} days before</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DailyBars title="Page views per day" unit="views" dates={now.dates} counts={now.views} />
        <DailyBars title="Orders per day" unit="orders" dates={now.dates} counts={now.ordersPerDay} />
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Ranking title="Most viewed pages" counts={pages} empty="No visits recorded yet." />
        <Ranking title="Most ordered dolls" counts={tally(now.made.map((o) => o.character_type))} empty="No orders in this period." />
        <Ranking title="Top occasions" counts={tally(now.made.map((o) => o.occasion))} empty="No orders in this period." />
      </div>
      <p className={`mt-3 text-xs ${muted}`}>Page views count every page opened, so one visitor can add several. Your own visits while signed in are not counted. Cancelled orders are left out.</p>
    </section>
  );
};
