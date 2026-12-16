import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Image, LayoutDashboard, LogOut, MessageCircle, Palette, Search, Settings, ShoppingBag, Star } from 'lucide-react';
import { api, json } from '../lib/api';
import { BRAND_CONTACTS, IMAGES } from '../data/chibiData';
import { DollPattern } from '../components/admin/DollPattern';
import { DollStack } from '../components/admin/DollStack';
import { OverviewTab } from '../components/admin/OverviewTab';
import { OrdersTab } from '../components/admin/OrdersTab';
import { MessagesTab } from '../components/admin/MessagesTab';
import { CreationsTab } from '../components/admin/CreationsTab';
import { GalleryTab } from '../components/admin/GalleryTab';
import { ReviewsTab } from '../components/admin/ReviewsTab';
import { SettingsTab } from '../components/admin/SettingsTab';
import { Message } from '../components/admin/MessagesTab';
import { orderSearch } from '../components/admin/orders';
import { btnPrimary, card, input, label, muted } from '../components/admin/ui';

const TABS = [
  { id: 'overview', title: 'Overview', Icon: LayoutDashboard, Page: OverviewTab },
  { id: 'orders', title: 'Orders', Icon: ShoppingBag, Page: OrdersTab },
  { id: 'messages', title: 'Messages', Icon: MessageCircle, Page: MessagesTab },
  { id: 'creations', title: 'Creations', Icon: Palette, Page: CreationsTab },
  { id: 'gallery', title: 'Gallery', Icon: Image, Page: GalleryTab },
  { id: 'reviews', title: 'Reviews', Icon: Star, Page: ReviewsTab },
  { id: 'settings', title: 'Settings', Icon: Settings, Page: SettingsTab },
];
// the open page lives in the URL (#admin/orders), so refresh and Back work
const tabOf = (hash: string) => TABS.find((t) => t.id === hash.split('/')[1]) ?? TABS[0];


export default function AdminPage() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [hash, setHash] = useState(window.location.hash);
  const [unread, setUnread] = useState(0);
  const tab = tabOf(hash);

  useEffect(() => {
    api<{ admin: boolean }>('/api/admin/me').then((r) => setSignedIn(r.admin)).catch(() => setSignedIn(false));
    const onHash = () => { setHash(window.location.hash); setError(''); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const count = () => {
      api<Message[]>('/api/admin/messages').then((m) => setUnread(m.filter((x) => !x.read).length)).catch(() => {});
    };
    count();
    window.addEventListener('admin-change', count);
    return () => window.removeEventListener('admin-change', count);
  }, [signedIn]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api('/api/admin/login', json('POST', { username, password }));
      setSignedIn(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    }
    setPassword('');
    setShowPassword(false);
  };

  const signOut = async () => {
    try {
      await api('/api/admin/logout', { method: 'POST' });
      setError('');
      setSignedIn(false);
    } catch {
      setError('Could not sign out. Check your connection and try again.');
    }
  };

  if (signedIn === null) return <p className="p-8 text-[#3E4A5B]">Loading…</p>;

  if (!signedIn) {
    return (
      <main className="relative isolate min-h-screen grid place-items-center overflow-hidden bg-[#121844] p-4 text-[#101B2B]">
        <DollPattern />
        <form onSubmit={signIn} className={`${card} w-full max-w-sm !p-8 !rounded-3xl space-y-4 shadow-2xl`}>
          <img src={BRAND_CONTACTS.logo} alt="" className="size-16 rounded-full" />
          <h1 className="font-serif text-2xl font-normal tracking-tight">Welcome to <span className="brand-script mx-1">Chibs&amp;co</span> Admin Page</h1>
          <label className={label}>
            <span>Username</span>
            <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className={input} />
          </label>
          <div className={label}>
            <label htmlFor="admin-password">Password</label>
            <div className="relative">
              <input id="admin-password" type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoCapitalize="none" spellCheck={false} className={`${input} !pr-11`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center hover:text-[#101B2B]">
                {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-[#7D2235]">{error}</p>}
          <button className={`${btnPrimary} w-full`}>Sign in</button>
          <a href="#home" className={`block text-center text-sm ${muted} underline`}>Back to the website</a>
        </form>
      </main>
    );
  }

  const nav = 'flex items-center gap-3 rounded-full px-4 py-2.5 text-sm whitespace-nowrap cursor-pointer';
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#101B2B] md:flex md:gap-2 md:p-4">
      <aside className="relative isolate overflow-hidden bg-[#121844] text-white p-3 md:w-56 md:shrink-0 md:h-[calc(100vh-2rem)] md:sticky md:top-4 md:rounded-3xl md:p-4 md:flex md:flex-col">
        <DollPattern opacity={0.3} scale={0.55} />
        <div className="flex items-center gap-2.5 px-2 pb-3 md:pb-6 md:pt-1">
          <img src={BRAND_CONTACTS.logo} alt="" className="size-9 rounded-full" />
          <span className="brand-script text-lg">Chibs &amp;co.</span>
        </div>
        <nav aria-label="Admin" className="flex md:flex-col gap-1.5 overflow-auto [scrollbar-width:none] md:min-h-0 md:flex-initial">
          {TABS.map(({ id, title, Icon }) => (
            <a key={id} href={`#admin/${id}`} aria-current={tab.id === id ? 'page' : undefined} className={`${nav} ${tab.id === id ? 'bg-[#7D2235] text-[#FAF7F2]' : 'hover:bg-white/10'}`}>
              <Icon className="size-4 shrink-0" aria-hidden /> {title}
              {id === 'messages' && unread > 0 && (
                <span className="relative ml-auto min-w-5 rounded-full bg-[#F6DDD7] px-1.5 text-center text-xs leading-5 text-[#101B2B]">{unread}<span className="sr-only"> unread</span></span>
              )}
            </a>
          ))}
          <button onClick={signOut} className={`${nav} hover:bg-white/10`}><LogOut className="size-4 shrink-0" aria-hidden /> Sign out</button>
          <a href="#home" className={`${nav} hover:bg-white/10 md:[@media(min-height:820px)]:hidden`}>View website</a>
        </nav>
        <a href="#home" className="relative mt-2 hidden rounded-2xl bg-[#E8A598] p-4 pt-8 text-sm font-medium text-[#101B2B] md:[@media(min-height:820px)]:block">
          <span className="absolute -top-5 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full border-4 border-[#101B2B] bg-white"><ArrowUpRight className="size-4" aria-hidden /></span>
          See your website as customers do
        </a>
        <DollStack />
      </aside>
      {/* role instead of <main>: the storefront's scroll animations in index.css target every <main> */}
      <div role="main" className="min-w-0 flex-1 p-4 md:px-6 md:py-3">
        <header className="flex flex-wrap items-center gap-3 mb-6">
          <h1 className="mr-auto font-serif text-3xl font-normal tracking-tight">{tab.id === 'overview' ? 'Welcome back 👋' : tab.title}</h1>
          {tab.id !== 'orders' && (
            <form role="search" className="relative w-full sm:w-60" onSubmit={(e) => {
              e.preventDefault();
              window.location.hash = orderSearch(String(new FormData(e.currentTarget).get('q')).trim());
            }}>
              <Search className={`absolute left-3.5 top-1/2 size-4 -translate-y-1/2 ${muted}`} aria-hidden />
              <input name="q" type="search" aria-label="Search orders" placeholder="Search orders" className={`${input} !rounded-full !border-transparent focus:!border-[#101B2B] !pl-10`} />
            </form>
          )}
          <img src={IMAGES.logo} alt="" className="hidden sm:block size-10 rounded-full" />
        </header>
        {error && <p role="alert" className="mb-4 rounded-xl border border-[#7D2235] bg-white px-4 py-3 text-sm text-[#7D2235]">{error}</p>}
        <tab.Page key={hash} onError={setError} />
      </div>
    </div>
  );
}
