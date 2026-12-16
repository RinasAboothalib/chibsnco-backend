import React, { useState } from 'react';
import { OnError, useAdminList } from './useAdminList';
import { btn, btnPrimary, card, input } from './ui';

type Review = { id: number; quote: string; author: string; occasion: string; location: string; published: boolean };

export const ReviewsTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items: reviews, loading, create, patch, remove } = useAdminList<Review>('reviews', onError);
  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [occasion, setOccasion] = useState('');
  const [location, setLocation] = useState('');

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await create({ quote: quote.trim(), author: author.trim(), occasion: occasion.trim(), location: location.trim() })) {
      setQuote(''); setAuthor(''); setOccasion(''); setLocation('');
    }
  };

  return (
    <>
      <p className="text-xs text-[#5C6A79] mb-4">These are the reviews on your home page. Only publish real ones; untick “Visible on the site” to hide one.</p>
      <form onSubmit={add} className={`${card} grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6`}>
        <textarea required maxLength={1000} rows={3} value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="What the customer said" aria-label="What the customer said" className={`${input} sm:col-span-3`} />
        <input required maxLength={100} value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Customer name" aria-label="Customer name" className={input} />
        <input maxLength={100} value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Occasion (e.g. Wedding)" aria-label="Occasion (e.g. Wedding)" className={input} />
        <input maxLength={100} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Place (e.g. Colombo)" aria-label="Place (e.g. Colombo)" className={input} />
        <button className={`${btnPrimary} sm:col-span-3`}>Add review</button>
      </form>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className={`${card} space-y-2`}>
            <textarea aria-label="Review text" defaultValue={r.quote} maxLength={1000} rows={3} onBlur={(e) => e.target.value.trim() && e.target.value !== r.quote && patch(r.id, { quote: e.target.value.trim() })} className={input} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input aria-label="Customer name" defaultValue={r.author} maxLength={100} onBlur={(e) => e.target.value.trim() && e.target.value !== r.author && patch(r.id, { author: e.target.value.trim() })} className={input} />
              <input aria-label="Occasion" defaultValue={r.occasion} maxLength={100} onBlur={(e) => e.target.value !== r.occasion && patch(r.id, { occasion: e.target.value.trim() })} className={input} />
              <input aria-label="Place" defaultValue={r.location} maxLength={100} onBlur={(e) => e.target.value !== r.location && patch(r.id, { location: e.target.value.trim() })} className={input} />
            </div>
            <div className="flex items-center gap-2 text-sm">
              <label className="flex items-center gap-1"><input type="checkbox" checked={r.published} onChange={(e) => patch(r.id, { published: e.target.checked })} /> Visible on the site</label>
              <button onClick={() => remove(r.id, `${r.author}'s review`)} className={`${btn} ml-auto text-[#7D2235]`}>Delete</button>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-sm text-[#5C6A79]">{loading ? 'Loading…' : 'No reviews added yet.'}</p>}
      </div>
    </>
  );
};
