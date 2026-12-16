import React, { useState } from 'react';
import { CATEGORY_LABELS, CreationRow, imageSrc } from '../../data/chibiData';
import { OnError, errorText, useAdminList } from './useAdminList';
import { uploadPhoto } from './uploadPhoto';
import { btn, btnPrimary, card, input, label } from './ui';

type Creation = CreationRow & { id: number; published: boolean };

const CreationForm: React.FC<{
  item?: Creation; onSave: (c: Partial<Creation>) => Promise<boolean>; onClose: () => void; onError: OnError;
}> = ({ item, onSave, onClose, onError }) => {
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k)).trim();
    const file = f.get('photo') as File;
    setBusy(true);
    try {
      const ok = await onSave({
        name: text('name'), category: text('category'), description: text('description'), badge: text('badge'), prompt: text('prompt'),
        ...(file.size > 0 && { image_url: await uploadPhoto(file) }),
      });
      if (ok) return onClose();
    } catch (err) {
      onError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className={`${card} grid grid-cols-1 sm:grid-cols-2 gap-3`}>
      <label className={label}><span>Name</span><input name="name" required maxLength={120} defaultValue={item?.name} className={input} /></label>
      <label className={label}>
        <span>Category</span>
        <select name="category" defaultValue={item?.category ?? 'couples'} className={input}>
          {Object.entries(CATEGORY_LABELS).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
        </select>
      </label>
      <label className={`${label} sm:col-span-2`}><span>Description</span><textarea name="description" required rows={3} maxLength={600} defaultValue={item?.description} className={input} /></label>
      <label className={label}><span>Badge (optional)</span><input name="badge" maxLength={40} defaultValue={item?.badge} placeholder="Gift Ready" className={input} /></label>
      <label className={label}><span>{item ? 'Replace photo (optional)' : 'Photo'}</span><input name="photo" type="file" accept="image/*" required={!item} className={input} /></label>
      <label className={`${label} sm:col-span-2`}><span>WhatsApp message (optional, added to what the customer sends)</span><textarea name="prompt" rows={2} maxLength={500} defaultValue={item?.prompt} className={input} /></label>
      <div className="sm:col-span-2 flex gap-2">
        <button disabled={busy} className={btnPrimary}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" onClick={onClose} className={btn}>Cancel</button>
      </div>
    </form>
  );
};

export const CreationsTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items, loading, create, patch, remove } = useAdminList<Creation>('creations', onError);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const close = () => setEditing(null);
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3 mb-5">
        <p className="text-sm text-[#5C6A79]">The doll types shown on the home page and at the top of the Gallery page.</p>
        <button onClick={() => setEditing('new')} className={`${btnPrimary} ml-auto shrink-0`}>Add creation</button>
      </div>
      {editing === 'new' && <CreationForm onSave={create} onClose={close} onError={onError} />}
      {items.map((c) => editing === c.id ? (
        <CreationForm key={c.id} item={c} onSave={(change) => patch(c.id, change)} onClose={close} onError={onError} />
      ) : (
        <div key={c.id} className={`${card} flex flex-col sm:flex-row gap-4`}>
          <img src={imageSrc(c.image_url)} alt="" className="w-full sm:w-32 h-32 sm:h-24 object-cover rounded-lg shrink-0" />
          <div className="min-w-0 flex-1 text-sm">
            <h2 className="font-medium">{c.name}</h2>
            <p className="text-[#5C6A79]">{CATEGORY_LABELS[c.category as keyof typeof CATEGORY_LABELS]}{c.badge && ` · ${c.badge}`}</p>
            <p className="mt-1 text-[#5C6A79] line-clamp-2">{c.description}</p>
          </div>
          <div className="flex sm:flex-col items-center sm:items-end gap-2 text-sm">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.published} onChange={(e) => void patch(c.id, { published: e.target.checked })} /> Visible</label>
            <div className="flex gap-2">
              <button onClick={() => setEditing(c.id)} className={btn}>Edit</button>
              <button onClick={() => remove(c.id, `"${c.name}"`)} className={`${btn} text-[#7D2235]`}>Delete</button>
            </div>
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="text-sm text-[#5C6A79]">{loading ? 'Loading…' : 'No creations yet.'}</p>}
    </div>
  );
};
