export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(path, { credentials: 'same-origin', ...init });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? `Request failed (${r.status})`);
  return (r.status === 204 ? undefined : await r.json()) as T;
}
export const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// Best-effort copy for the admin dashboard; a failure must never block WhatsApp or email.
export const logMessage = (channel: 'whatsapp' | 'email', message: string, name = '') => {
  if (message.trim()) api('/api/messages', { ...json('POST', { channel, message, name }), keepalive: true }).catch(() => {});
};
