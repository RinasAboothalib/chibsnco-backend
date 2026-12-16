import { useEffect, useState } from 'react';
import { api, json } from '../../lib/api';

export type OnError = (message: string) => void;
export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

// Load, add, edit and delete for one collection. Actions resolve to false when they fail, after reporting why.
export function useAdminList<T extends { id: number }>(name: string, onError: OnError) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const url = `/api/admin/${name}`;

  const attempt = async (work: () => Promise<void>) => {
    onError('');
    try {
      await work();
      return true;
    } catch (e) {
      onError(errorText(e));
      return false;
    }
  };

  const change = (work: () => Promise<void>) => attempt(work).finally(() => window.dispatchEvent(new Event('admin-change')));

  const load = () => attempt(async () => setItems(await api<T[]>(url))).finally(() => setLoading(false));
  useEffect(() => { void load(); }, []);

  return {
    items,
    loading,
    load,
    create: (item: Partial<T>) => change(async () => {
      const row = await api<T>(url, json('POST', item));
      setItems((x) => [row, ...x]);
    }),
    patch: (id: number, edits: Partial<T>) => change(async () => {
      const row = await api<T>(`${url}/${id}`, json('PATCH', edits));
      setItems((x) => x.map((y) => (y.id === id ? row : y)));
    }),
    remove: (id: number, what: string) => {
      if (!confirm(`Delete ${what} for good?`)) return;
      void change(async () => {
        await api(`${url}/${id}`, { method: 'DELETE' });
        setItems((x) => x.filter((y) => y.id !== id));
      });
    },
  };
}
