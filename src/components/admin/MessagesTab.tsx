import React from 'react';
import { OnError, useAdminList } from './useAdminList';
import { btn, card } from './ui';

export type Message = { id: number; created_at: string; name: string; message: string; channel: 'whatsapp' | 'email'; read: boolean };

export const MessagesTab: React.FC<{ onError: OnError }> = ({ onError }) => {
  const { items, loading, load, patch, remove } = useAdminList<Message>('messages', onError);
  return (
    <>
      <div className="flex items-start gap-3 mb-5">
        <p className="text-sm text-[#5C6A79]">A copy of what visitors typed on the contact page and in “Let’s talk”. Reply in WhatsApp or email, where the message arrives if they pressed send there.</p>
        <button onClick={() => void load()} className={`${btn} ml-auto shrink-0`}>Refresh</button>
      </div>
      <div className="space-y-3">
        {items.map((m) => (
          <div key={m.id} className={`${card} ${m.read ? '' : '!border-[#7D2235]'}`}>
            <div className="flex flex-wrap items-center gap-x-2 text-sm">
              <span className="font-medium">{m.name || 'No name given'}</span>
              <span className="text-[#5C6A79]">via {m.channel === 'email' ? 'email' : 'WhatsApp'} · {new Date(m.created_at).toLocaleString()}</span>
              {!m.read && <span className="text-xs font-medium text-[#7D2235]">Unread</span>}
            </div>
            <p className="my-2 text-sm whitespace-pre-wrap break-words">{m.message}</p>
            <div className="flex gap-2">
              <button onClick={() => void patch(m.id, { read: !m.read })} className={btn}>{m.read ? 'Mark unread' : 'Mark read'}</button>
              <button onClick={() => remove(m.id, 'this message')} className={`${btn} text-[#7D2235]`}>Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-[#5C6A79]">{loading ? 'Loading…' : 'No messages yet.'}</p>}
      </div>
    </>
  );
};
