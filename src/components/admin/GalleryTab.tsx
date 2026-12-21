import React, { useState } from 'react';
import { PhotoRow, imageSrc } from '../../data/chibiData';
import { OnError, errorText, useAdminList } from './useAdminList';
import { uploadPhoto } from './uploadPhoto';
import { btn, btnPrimary, card, input } from './ui';

type Photo = PhotoRow & { id: number; published: boolean };

export const GalleryTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items: photos, loading, create, patch, remove } = useAdminList<Photo>('gallery', onError);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Creations');
  const [whole, setWhole] = useState(false);
  const [busy, setBusy] = useState(false);

  const upload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!file) return;
    setBusy(true);
    try {
      const ok = await create({
        title: title.trim(), subtitle: subtitle.trim(), category: category.trim() || 'Creations',
        fit: whole ? 'contain' : null, image_url: await uploadPhoto(file),
      });
      if (ok) {
        setFile(null); setTitle(''); setSubtitle(''); setWhole(false);
        form.reset();
      }
    } catch (err) {
      onError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <>
      <form onSubmit={upload} className={`${card} grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6`}>
        <input aria-label="Photo file" type="file" accept="image/*" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={`${input} sm:col-span-2`} />
        <input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Title" className={input} />
        <input maxLength={200} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Short description" aria-label="Short description" className={input} />
        <input list="cats" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" aria-label="Category" className={input} />
        <datalist id="cats">{[...new Set(photos.map((p) => p.category))].map((c) => <option key={c} value={c} />)}</datalist>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} /> Show the whole photo (don&apos;t crop)</label>
        <button disabled={busy} className={`${btnPrimary} sm:col-span-2`}>{busy ? 'Uploading…' : 'Upload photo'}</button>
      </form>
      <p className="text-xs text-[#5C6A79] mb-4">Newest photos show first on the Gallery page. Text saves when you click away.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {photos.map((p) => (
          <div key={p.id} className={`${card} flex gap-3`}>
            <img loading="lazy" src={imageSrc(p.image_url)} alt="" className="w-24 h-24 object-cover rounded-lg shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <input aria-label="Title" defaultValue={p.title} maxLength={120} onBlur={(e) => e.target.value.trim() && e.target.value !== p.title && patch(p.id, { title: e.target.value.trim() })} className={input} />
              <input aria-label="Short description" defaultValue={p.subtitle} maxLength={200} onBlur={(e) => e.target.value !== p.subtitle && patch(p.id, { subtitle: e.target.value })} className={input} />
              <input aria-label="Category" defaultValue={p.category} list="cats" maxLength={60} onBlur={(e) => e.target.value.trim() && e.target.value !== p.category && patch(p.id, { category: e.target.value.trim() })} className={input} />
              <div className="flex items-center gap-2 text-sm">
                <label className="flex items-center gap-1"><input type="checkbox" checked={p.published} onChange={(e) => patch(p.id, { published: e.target.checked })} /> Visible</label>
                <label className="flex items-center gap-1"><input type="checkbox" checked={p.fit === 'contain'} onChange={(e) => patch(p.id, { fit: e.target.checked ? 'contain' : null })} /> Whole photo</label>
                <button onClick={() => remove(p.id, `"${p.title}"`)} className={`${btn} ml-auto text-[#7D2235]`}>Delete</button>
              </div>
            </div>
          </div>
        ))}
        {photos.length === 0 && <p className="text-sm text-[#5C6A79]">{loading ? 'Loading…' : 'No photos yet.'}</p>}
      </div>
    </>
  );
};
