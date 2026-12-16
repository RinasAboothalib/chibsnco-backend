import React, { useState } from 'react';
import { ArrowUpRight, Brush, ChevronLeft, ChevronRight, MessageCircle, Package, ShoppingBag } from 'lucide-react';
import { CATEGORY_LABELS, CreationRow, IMAGES, PhotoRow, ReviewRow, imageSrc } from '../../data/chibiData';
import { Order, day, isLate, isOpen, orderSearch } from './orders';
import { Analytics } from './Analytics';
import { Message } from './MessagesTab';
import { OnError, useAdminList } from './useAdminList';
import { btnPrimary, card, muted } from './ui';

const TINTS = ['bg-[#F6DDD7]', 'bg-[#EAE2D7]', 'bg-[#DCE3EA]', 'bg-[#F3E3CF]'];
const STAGES = ['new', 'painting', 'ready', 'delivered'];
type Published = { id: number; published: boolean };
const rupees = (n: number) => `Rs. ${n.toLocaleString('en-US')}`;


const Heading: React.FC<{ children: React.ReactNode; tab?: string }> = ({ children, tab }) => (
  <div className="flex items-baseline justify-between gap-3 mb-3">
    <h2 className="text-lg font-medium">{children}</h2>
    {tab && <a href={`#admin/${tab}`} className={`text-sm underline underline-offset-2 ${muted}`}>View all</a>}
  </div>
);
const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className={`text-sm ${muted}`}>{children}</p>;

const Calendar: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const due = new Map<string, number>();
  for (const o of orders) if (isOpen(o) && o.due_date) due.set(o.due_date, (due.get(o.due_date) ?? 0) + 1);
  const arrow = 'p-1.5 rounded-lg bg-[#F6F1EA] cursor-pointer hover:bg-[#EAE2D7]';

  return (
    <section className={card} aria-label="Due dates">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setOffset(offset - 1)} aria-label="Previous month" className={arrow}><ChevronLeft className="size-4" /></button>
        <h2 className="text-sm font-medium">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
        <button onClick={() => setOffset(offset + 1)} aria-label="Next month" className={arrow}><ChevronRight className="size-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} aria-hidden className="bg-[#F6F1EA] py-2 font-medium first:rounded-l-lg [&:nth-child(7)]:rounded-r-lg">{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const date = day(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const n = due.get(date);
          const look = `relative mx-auto grid size-8 place-items-center rounded-full ${date === day() ? 'bg-[#7D2235] font-semibold text-[#FAF7F2]' : ''}`;
          const start = i === 0 ? { gridColumnStart: first.getDay() + 1 } : undefined;
          return (
            <span key={date} style={start}>
              {n ? (
                <a href={orderSearch(date)} aria-label={`${date}: ${n} due`} title={`${n} due`} className={`${look} font-semibold ${date === day() ? '' : 'hover:bg-[#EAE2D7]'}`}>
                  {i + 1}<i className="absolute -bottom-0.5 size-1.5 rounded-full bg-[#8C6544]" />
                </a>
              ) : <span className={look}>{i + 1}</span>}
            </span>
          );
        })}
      </div>
      <p className={`mt-3 flex items-center gap-2 text-xs ${muted}`}><i className="size-1.5 rounded-full bg-[#8C6544]" /> Order due</p>
    </section>
  );
};

export const OverviewTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items: orders, loading } = useAdminList<Order>('orders', onError);
  const { items: messages, loading: loadingMessages } = useAdminList<Message>('messages', onError);
  const { items: creations, loading: loadingCreations } = useAdminList<CreationRow & Published>('creations', onError);
  const { items: photos, loading: loadingPhotos } = useAdminList<PhotoRow & Published>('gallery', onError);
  const { items: reviews, loading: loadingReviews } = useAdminList<ReviewRow & Published>('reviews', onError);
  if (loading || loadingMessages || loadingCreations || loadingPhotos || loadingReviews) return <Empty>Loading…</Empty>;

  const fresh = orders.filter((o) => o.status === 'new').slice(0, 3);
  const making = orders.filter((o) => o.status === 'painting' || o.status === 'ready').slice(0, 4);
  const due = orders.filter((o) => isOpen(o) && o.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 4);
  const shown = { creations: creations.filter((c) => c.published), reviews: reviews.filter((r) => r.published) };
  const thisMonth = orders.filter((o) => o.status !== 'cancelled' && day(new Date(o.created_at)).startsWith(day().slice(0, 7)));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_18rem] gap-6">
      <div className="min-w-0 space-y-6">
        <Analytics orders={orders} messages={messages} onError={onError} />

        <section>
          <Heading tab="creations">On your website</Heading>
          <p className={`-mt-2 mb-3 text-sm ${muted}`}>
            {shown.creations.length} creations, <a href="#admin/gallery" className="underline underline-offset-2">{photos.filter((p) => p.published).length} gallery photos</a> and <a href="#admin/reviews" className="underline underline-offset-2">{shown.reviews.length} reviews</a> showing now
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {shown.creations.slice(0, 6).map((c) => (
              <a key={c.id} href="#admin/creations" className={`${card} !p-2.5 hover:shadow-md transition-shadow`}>
                <img src={imageSrc(c.image_url)} alt="" className="h-28 w-full rounded-xl object-cover" />
                <b className="mt-2.5 block truncate px-1 text-sm font-medium">{c.name}</b>
                <span className={`block truncate px-1 pb-1 text-xs ${muted}`}>{CATEGORY_LABELS[c.category as keyof typeof CATEGORY_LABELS]}{c.badge && ` · ${c.badge}`}</span>
              </a>
            ))}
          </div>
        </section>

        <section>
          <Heading tab="orders">New orders</Heading>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {fresh.map((o, i) => (
              <a key={o.id} href={orderSearch(o.name)} className={`${card} hover:shadow-md transition-shadow`}>
                <span className="flex items-center gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${TINTS[i]}`}><ShoppingBag className="size-4.5" aria-hidden /></span>
                  <span className="min-w-0 text-sm"><b className="block truncate font-medium">{o.name}</b><span className={`block truncate text-xs ${muted}`}>{o.character_type}</span></span>
                </span>
                <span className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <span><span className={`block text-xs ${muted}`}>Price</span>{o.price == null ? 'Not set' : rupees(o.price)}</span>
                  <span className="min-w-0"><span className={`block text-xs ${muted}`}>Occasion</span><span className="block truncate">{o.occasion}</span></span>
                </span>
              </a>
            ))}
            {fresh.length === 0 && <div className={`${card} sm:col-span-3`}><Empty>No new orders. They appear here when a customer sends the custom order form.</Empty></div>}
          </div>
        </section>

        <section className={card}>
            <Heading>Due next</Heading>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {due.map((o, i) => (
                <li key={o.id}>
                  <a href={orderSearch(o.name)} className="group flex items-center gap-3 text-sm">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TINTS[i]}`}><Package className="size-4.5" aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate font-medium">{o.name}</b>
                      <span className={`block truncate text-xs ${isLate(o) ? 'font-medium text-[#7D2235]' : muted}`}>{o.due_date}{isLate(o) && ' (late)'}</span>
                    </span>
                    <span className="rounded-lg bg-[#F6F1EA] p-1.5 group-hover:bg-[#E8A598]"><ChevronRight className="size-4" aria-hidden /></span>
                  </a>
                </li>
              ))}
            </ul>
            {due.length === 0 && <Empty>No open orders have a due date. Set one on the Orders page.</Empty>}
        </section>

        <section>
          <Heading tab="orders">Being made</Heading>
          <div className="space-y-3">
            {making.map((o, i) => {
              const step = STAGES.indexOf(o.status) + 1;
              return (
                <a key={o.id} href={orderSearch(o.name)} className={`${card} !py-3 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_8rem_8rem] items-center gap-3 text-sm hover:shadow-md transition-shadow`}>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TINTS[(i + 2) % 4]}`}><Brush className="size-4.5" aria-hidden /></span>
                    <span className="min-w-0"><b className="block truncate font-medium">{o.character_type}</b><span className={`block truncate text-xs ${muted}`}>{o.name}</span></span>
                  </span>
                  <span className="hidden sm:block"><span className={`block text-xs ${muted}`}>Due</span>{o.due_date ?? 'Not set'}</span>
                  <span className="flex items-center gap-2 capitalize">
                    <svg viewBox="0 0 36 36" className="size-6 -rotate-90" aria-hidden>
                      <circle cx="18" cy="18" r="15" fill="none" stroke="#EFEAE2" strokeWidth="5" />
                      <circle cx="18" cy="18" r="15" fill="none" stroke="#7D2235" strokeWidth="5" strokeLinecap="round" pathLength={4} strokeDasharray={`${step} 4`} />
                    </svg>
                    {o.status}
                  </span>
                </a>
              );
            })}
            {making.length === 0 && <div className={card}><Empty>Nothing is being painted right now. Change an order’s status to “painting” to see it here.</Empty></div>}
          </div>
        </section>
      </div>

      <div className="min-w-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-6 content-start">
        <section className="relative overflow-hidden rounded-2xl bg-[#101B2B] p-5 text-white">
          <img src={IMAGES.petCompanion} alt="" className="absolute -right-8 -bottom-8 size-32 rounded-full object-cover" />
          <h2 className="text-sm text-white/75">This month</h2>
          <p className="mt-1 text-2xl font-medium">{rupees(thisMonth.reduce((sum, o) => sum + (o.price ?? 0), 0))}</p>
          <p className="text-sm text-white/75">from {thisMonth.length} {thisMonth.length === 1 ? 'order' : 'orders'}</p>
          <a href="#admin/orders" className={`${btnPrimary} mt-4 inline-flex items-center gap-1.5`}>Open orders <ArrowUpRight className="size-4" aria-hidden /></a>
        </section>
        <Calendar orders={orders} />
        <section className="sm:col-span-2 xl:col-span-1">
          <Heading tab="reviews">Reviews</Heading>
          <div className="space-y-3">
            {shown.reviews.slice(0, 3).map((r) => (
              <a key={r.id} href="#admin/reviews" className={`${card} text-sm hover:shadow-md transition-shadow`}>
                <span className={`line-clamp-2 ${muted}`}>“{r.quote}”</span>
                <b className="mt-2 block truncate font-medium">{r.author}</b>
                <span className={`block truncate text-xs ${muted}`}>{r.occasion}</span>
              </a>
            ))}
            {shown.reviews.length === 0 && <div className={card}><Empty>No reviews are showing on the website.</Empty></div>}
          </div>
        </section>
        <section className="sm:col-span-2 xl:col-span-1">
          <Heading tab="messages">Messages</Heading>
          <div className="space-y-3">
            {messages.slice(0, 3).map((m, i) => (
              <a key={m.id} href="#admin/messages" className={`${card} !p-3 flex items-center gap-3 text-sm hover:shadow-md transition-shadow`}>
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TINTS[i]}`}><MessageCircle className="size-4.5" aria-hidden /></span>
                <span className="min-w-0 flex-1"><b className="block truncate font-medium">{m.name || 'No name given'}</b><span className={`block truncate text-xs ${muted}`}>{m.message}</span></span>
                <span className={`rounded-full px-2.5 py-1 text-xs ${m.read ? 'bg-[#F6F1EA]' : 'bg-[#F6DDD7]'}`}>{m.read ? 'Read' : 'Unread'}</span>
              </a>
            ))}
            {messages.length === 0 && <div className={card}><Empty>No messages yet.</Empty></div>}
          </div>
        </section>
      </div>
    </div>
  );
};
