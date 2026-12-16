import React, { useEffect, useState } from 'react';
import { api, json } from '../../lib/api';
import { ContactSettings, applyContacts } from '../../data/chibiData';
import { OnError, errorText } from './useAdminList';
import { btnPrimary, card, input, label } from './ui';

export const SettingsTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const [form, setForm] = useState<ContactSettings | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    api<ContactSettings>('/api/settings').then(setForm).catch((e) => onError(errorText(e)));
  }, []);
  if (!form) return <p className="text-sm text-[#5C6A79]">Loading…</p>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    onError('');
    try {
      const s = await api<ContactSettings>('/api/admin/settings', json('PUT', form));
      setForm(s);
      applyContacts(s);
      setSaved(true);
    } catch (err) {
      onError(errorText(err));
    }
  };
  const field = (key: keyof ContactSettings, text: string, type: string, max: number) => (
    <label className={label}>
      <span>{text}</span>
      <input required type={type} maxLength={max} value={form[key]} onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setSaved(false); }} className={input} />
    </label>
  );

  return (
    <form onSubmit={save} className={`${card} max-w-xl space-y-4`}>
      <p className="text-sm text-[#5C6A79]">Used by every contact link and order button on the website.</p>
      {field('whatsapp', 'WhatsApp and phone number, with country code', 'tel', 30)}
      {field('email', 'Email', 'email', 200)}
      {field('instagram', 'Instagram username', 'text', 30)}
      <div className="flex items-center gap-3">
        <button className={btnPrimary}>Save</button>
        <span role="status" className="text-sm text-[#15803d]">{saved && 'Saved. The website now uses these.'}</span>
      </div>
    </form>
  );
};
