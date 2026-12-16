import React, { useState } from 'react';
import { CHARACTER_OPTIONS, OCCASION_OPTIONS } from '../../data/chibiData';
import { Order, STATUSES, isLate } from './orders';
import { OnError, useAdminList } from './useAdminList';
import { btn, btnPrimary, card, input, label } from './ui';

export const OrdersTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items: orders, loading, load, create, patch, remove } = useAdminList<Order>('orders', onError);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState(() => decodeURIComponent(window.location.hash.split('/')[2] ?? '')); // set by links from Overview
  const [adding, setAdding] = useState(false);

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k)).trim();
    const ok = await create({
      name: text('name'), phone: text('phone'), character_type: text('character_type'), occasion: text('occasion'),
      notes: text('notes') || null, price: text('price') ? Number(text('price')) : null, due_date: text('due_date') || null,
    });
    if (ok) setAdding(false);
  };

  const q = search.trim().toLowerCase();
  const shown = orders.filter((o) =>
    (filter === 'all' || o.status === filter) &&
    (!q || [o.name, o.phone, o.character_type, o.occasion, o.notes, o.admin_note, o.due_date].some((v) => v?.toLowerCase().includes(q))));

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-3">
        <input type="search" aria-label="Search orders" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, notes…" className={`${input} sm:!w-72`} />
        <button onClick={() => void load()} className={`${btn} sm:ml-auto`}>Refresh</button>
        <button onClick={() => setAdding(!adding)} aria-expanded={adding} className={btnPrimary}>{adding ? 'Close form' : 'Add order'}</button>
      </div>
      <div className="flex flex-wrap gap-2 mb-5">
        {['all', ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} className={`${btn} capitalize ${filter === s ? '!bg-[#101B2B] !text-white' : ''}`}>
            {s} ({s === 'all' ? orders.length : orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>

      {adding && (
        <form onSubmit={add} className={`${card} grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5`}>
          <label className={label}><span>Customer name</span><input name="name" required maxLength={100} className={input} /></label>
          <label className={label}><span>Phone / WhatsApp</span><input name="phone" type="tel" required maxLength={30} className={input} /></label>
          <label className={label}><span>What to make</span><input name="character_type" list="character-options" required maxLength={100} placeholder="Pick one or type" className={input} /></label>
          <label className={label}><span>Occasion</span><input name="occasion" list="occasion-options" required maxLength={100} placeholder="Pick one or type" className={input} /></label>
          <label className={label}><span>Price (Rs.)</span><input name="price" type="number" min={0} max={1e8} step={1} className={input} /></label>
          <label className={label}><span>Due date</span><input name="due_date" type="date" className={input} /></label>
          <label className={`${label} sm:col-span-2`}><span>Details</span><textarea name="notes" rows={3} maxLength={2000} className={input} /></label>
          <datalist id="character-options">{CHARACTER_OPTIONS.map((c) => <option key={c} value={c} />)}</datalist>
          <datalist id="occasion-options">{OCCASION_OPTIONS.map((c) => <option key={c} value={c} />)}</datalist>
          <button className={`${btnPrimary} sm:col-span-2`}>Save order</button>
        </form>
      )}

      <div className="space-y-3">
        {shown.map((o) => (
          <div key={o.id} className={`${card} space-y-3`}>
            <div className="flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
              <div className="text-sm min-w-0">
                <div className="font-medium">
                  {/* wa.me needs the country code, so local 07… numbers become 947… */}
                  {o.name} · <a className="underline" href={`https://wa.me/${o.phone.replace(/\D/g, '').replace(/^0(?!0)/, '94')}`} target="_blank" rel="noopener noreferrer">{o.phone}</a>
                </div>
                <div className="text-[#5C6A79]">{o.character_type} · {o.occasion}</div>
                {o.notes && <div className="mt-1 whitespace-pre-wrap break-words">{o.notes}</div>}
                <div className="mt-1 text-xs text-[#5C6A79]">Received {new Date(o.created_at).toLocaleString()}</div>
              </div>
              <select aria-label={`Status of ${o.name}'s order`} value={o.status} onChange={(e) => void patch(o.id, { status: e.target.value })} className={`${input} sm:!w-auto capitalize cursor-pointer`}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-[8rem_10rem_1fr_auto] gap-2 items-end">
              <label className={label}>
                <span>Price (Rs.)</span>
                <input
                  type="number" min={0} max={1e8} step={1} defaultValue={o.price ?? ''} className={input}
                  onBlur={(e) => {
                    const price = e.target.value ? Number(e.target.value) : null;
                    if (e.target.checkValidity() && price !== (o.price ?? null)) void patch(o.id, { price });
                    else if (!e.target.checkValidity()) onError('Price must be a whole number of rupees');
                  }}
                />
              </label>
              <label className={label}>
                <span>Due date{isLate(o) && <b className="text-[#7D2235]"> (late)</b>}</span>
                <input type="date" defaultValue={o.due_date ?? ''} className={input} onBlur={(e) => (e.target.value || null) !== (o.due_date ?? null) && void patch(o.id, { due_date: e.target.value || null })} />
              </label>
              <label className={`${label} col-span-2 sm:col-span-1`}>
                <span>Private note</span>
                <input defaultValue={o.admin_note ?? ''} maxLength={2000} className={input} onBlur={(e) => e.target.value !== (o.admin_note ?? '') && void patch(o.id, { admin_note: e.target.value || null })} />
              </label>
              <button onClick={() => remove(o.id, `${o.name}'s order`)} className={`${btn} text-[#7D2235]`}>Delete</button>
            </div>
          </div>
        ))}
        {shown.length === 0 && <p className="text-sm text-[#5C6A79]">{loading ? 'Loading…' : orders.length ? 'No orders match.' : 'No orders yet.'}</p>}
      </div>
      {shown.length > 0 && <p className="mt-4 text-xs text-[#5C6A79]">Price, due date and note save when you click away.</p>}
    </>
  );
};
