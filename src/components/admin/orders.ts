export type Order = {
  id: number; created_at: string; name: string; phone: string;
  character_type: string; occasion: string; notes: string | null;
  status: string; admin_note: string | null;
  price?: number | null; due_date?: string | null; // missing on orders sent from the website
};

export const STATUSES = ['new', 'painting', 'ready', 'delivered', 'cancelled'];
export const isOpen = (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled';
export const day = (d = new Date()) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
export const orderSearch = (text: string) => `#admin/orders/${encodeURIComponent(text)}`;
export const isLate = (o: Order) => isOpen(o) && !!o.due_date && o.due_date < day();
