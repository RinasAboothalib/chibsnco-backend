// Chibs & Co. backend: serves the built site (dist/) plus a small JSON API and the admin dashboard's data.
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3101;
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const UPLOADS = path.join(DATA_DIR, 'uploads');
const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || '';
if (!ADMIN_USERNAME || !ADMIN_PASSWORD || SECRET.length < 16) {
  console.warn('ADMIN_USERNAME, ADMIN_PASSWORD and SESSION_SECRET (16+ chars) are not set: the admin login is disabled.');
}
fs.mkdirSync(UPLOADS, { recursive: true });

// ---- storage: one JSON file. shortcut: fine for a small shop's orders, move to MySQL if it outgrows this.
const FILE = path.join(DATA_DIR, 'data.json');
const db = fs.existsSync(FILE)
  ? JSON.parse(fs.readFileSync(FILE, 'utf8'))
  : { seq: 0, orders: [], gallery: [], reviews: [] };
const save = () => {
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(db));
  fs.renameSync(FILE + '.tmp', FILE);
};
const nextId = () => ++db.seq;
const stamp = () => ({ id: nextId(), created_at: new Date().toISOString() });

// First run: copy the site's built-in content in, so all of it can be edited. src/data/seed.json must be deployed too.
const seed = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'seed.json'), 'utf8'));
const fill = (rows, published = true) => rows.map((r) => ({ ...stamp(), ...r, published }));
if (!db.creations) {
  db.creations = fill(seed.creations);
  db.gallery.push(...fill(seed.gallery));
  db.messages = [];
  db.settings = seed.settings;
  save();
}
if (!db.reviews_seeded) {
  // a shop that already publishes its own reviews keeps the built-in ones hidden
  db.reviews.push(...fill(seed.reviews, !db.reviews.some((r) => r.published)));
  db.reviews_seeded = true;
  save();
}
if (!db.instagram_seeded) {
  // added after launch: give existing databases the Instagram products once
  db.creations.push(...fill(seed.creations.filter((r) => /^(christmas|insta|blackRed|sacred)/.test(r.image_url) && !db.creations.some((c) => c.name === r.name))));
  db.instagram_seeded = true;
  save();
}
if (!db.instagram_gallery_seeded) {
  db.gallery.push(...fill(seed.gallery.filter((r) => r.image_url.startsWith('/instagram/') && !db.gallery.some((g) => g.image_url === r.image_url))));
  db.instagram_gallery_seeded = true;
  save();
}
db.visits ??= {}; // { 'YYYY-MM-DD': { page: views } }, totals only: nothing about the visitor is stored
const BUILTIN_IMAGES = new Set([...seed.creations, ...seed.gallery].map((r) => r.image_url));

// ---- helpers
const str = (v, max, min = 0) => {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s.length >= min && s.length <= max ? s : null;
};
const hits = new Map(); // ip+key -> [timestamps]
const limited = (req, key, max, windowMs) => {
  const k = `${req.ip}|${key}`;
  const now = Date.now();
  const recent = (hits.get(k) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(k, recent);
  return recent.length > max;
};
// the longest window is an hour, so older entries can go
setInterval(() => {
  for (const [k, times] of hits) if (Date.now() - times.at(-1) > 3600e3) hits.delete(k);
}, 3600e3).unref();
const sha = (s) => crypto.createHash('sha256').update(s).digest();
// the login is part of the key, so changing it signs everyone out
const sign = (s) => crypto.createHmac('sha256', JSON.stringify([SECRET, ADMIN_USERNAME, ADMIN_PASSWORD])).update(s).digest('base64url');

const makeCookie = (req) => {
  const body = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 864e5 })).toString('base64url');
  return `sid=${body}.${sign(body)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${7 * 86400}${req.secure ? '; Secure' : ''}`;
};
const isAdmin = (req) => {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || SECRET.length < 16) return false;
  const m = /(?:^|; )sid=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return false;
  const [body, sig] = m[1].split('.');
  if (!body || !sig || !crypto.timingSafeEqual(sha(sig), sha(sign(body)))) return false;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
};
const requireAdmin = (req, res, next) => (isAdmin(req) ? next() : res.status(401).json({ error: 'Please sign in' }));

// ---- app
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  next();
});
app.use('/api', express.json({ limit: '20kb' }));

// public
app.post('/api/orders', (req, res) => {
  if (limited(req, 'order', 10, 3600e3)) return res.status(429).json({ error: 'Too many orders, try later' });
  const b = req.body ?? {};
  const order = {
    name: str(b.name, 100, 1),
    phone: str(b.phone, 30, 5),
    character_type: str(b.character_type, 100, 1),
    occasion: str(b.occasion, 100, 1),
    notes: b.notes == null ? null : str(b.notes, 2000),
  };
  if (Object.values(order).some((v, i) => v === null && i < 4) || (b.notes != null && order.notes === null)) {
    return res.status(400).json({ error: 'Invalid order' });
  }
  db.orders.unshift({ id: nextId(), created_at: new Date().toISOString(), ...order, status: 'new', admin_note: null });
  save();
  res.status(201).json({ ok: true });
});
app.post('/api/messages', (req, res) => {
  if (limited(req, 'message', 10, 3600e3)) return res.status(429).json({ error: 'Too many messages, try later' });
  const m = pick(req.body ?? {}, { name: ['str', 100], message: ['req', 2000], channel: ['enum', ['whatsapp', 'email']] });
  if (m.__bad || !m.message || !m.channel) return res.status(400).json({ error: 'Invalid message' });
  db.messages.unshift({ ...stamp(), name: '', ...m, read: false });
  save();
  res.status(201).json({ ok: true });
});
const PAGES = ['home', 'about', 'customization', 'store', 'gallery', 'how-it-works', 'contact', 'product', 'christmas'];
let visitSave;
app.post('/api/visits', (req, res) => {
  const page = req.body?.page;
  if (!PAGES.includes(page)) return res.status(400).json({ error: 'Unknown page' });
  if (!isAdmin(req) && !limited(req, 'visit', 120, 3600e3)) {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
    const counts = (db.visits[today] ??= {});
    counts[page] = (counts[page] ?? 0) + 1;
    // grouped, so a busy day does not rewrite the file on every page view
    visitSave ??= setTimeout(() => { visitSave = undefined; save(); }, 5000);
  }
  res.sendStatus(204);
});
app.get('/api/settings', (_req, res) => res.json(db.settings));
app.get('/api/creations', (_req, res) => res.json(db.creations.filter((c) => c.published).reverse())); // newest first
app.get('/api/gallery', (_req, res) => res.json(db.gallery.filter((g) => g.published)));
app.get('/api/reviews', (_req, res) => res.json(db.reviews.filter((r) => r.published)));

// admin session
app.post('/api/admin/login', (req, res) => {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || SECRET.length < 16) return res.status(503).json({ error: 'Admin is not configured' });
  if (limited(req, 'login', 10, 15 * 60e3)) return res.status(429).json({ error: 'Too many attempts, wait 15 minutes' });
  const { username, password } = req.body ?? {};
  const ok = typeof username === 'string' && typeof password === 'string'
    && crypto.timingSafeEqual(sha(username.trim().toLowerCase()), sha(ADMIN_USERNAME))
    && crypto.timingSafeEqual(sha(password), sha(ADMIN_PASSWORD));
  if (!ok) return res.status(401).json({ error: 'Wrong username or password' });
  res.set('Set-Cookie', makeCookie(req)).json({ ok: true });
});
app.post('/api/admin/logout', (_req, res) => res.set('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0').json({ ok: true }));
app.get('/api/admin/me', (req, res) => res.json({ admin: isAdmin(req) }));

// everything below needs the admin cookie
app.use('/api/admin', requireAdmin);

app.get('/api/admin/visits', (_req, res) => res.json(db.visits));

const pick = (body, spec) => {
  const out = {};
  for (const [k, [kind, max]] of Object.entries(spec)) {
    if (!(k in body)) continue;
    const v = body[k];
    if (v === null && kind.startsWith('null')) out[k] = null;
    else if (kind === 'bool') typeof v === 'boolean' ? (out[k] = v) : (out.__bad = true);
    else if (kind === 'enum') max.includes(v) ? (out[k] = v) : (out.__bad = true);
    else if (kind === 'nullint') Number.isInteger(v) && v >= 0 && v <= max ? (out[k] = v) : (out.__bad = true);
    else if (kind === 'nulldate') /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) ? (out[k] = v) : (out.__bad = true);
    else if (kind === 'image') isImage(v) ? (out[k] = v) : (out.__bad = true);
    else if (kind === 'images') Array.isArray(v) && v.length <= max && new Set(v).size === v.length && v.every(isImage) ? (out[k] = v) : (out.__bad = true);
    else {
      const s = str(v, max, kind === 'req' ? 1 : 0);
      s === null ? (out.__bad = true) : (out[k] = s);
    }
  }
  return out;
};
const isImage = (v) =>
  BUILTIN_IMAGES.has(v) || (/^\/uploads\/[\w-]+\.jpg$/.test(v) && fs.existsSync(path.join(UPLOADS, path.basename(v))));
// Delete an uploaded photo once nothing shows it any more; built-in images are not files here.
const dropImage = (url) => {
  if (!url?.startsWith('/uploads/') || [...db.gallery, ...db.creations].some((x) => x.image_url === url || x.images?.includes(url))) return;
  fs.rmSync(path.join(UPLOADS, path.basename(url)), { force: true });
};

// list, edit and delete for every collection; create too when defaults are given
const crud = (name, spec, defaults) => {
  const find = (req) => db[name].find((x) => x.id === Number(req.params.id));
  app.get(`/api/admin/${name}`, (_req, res) => res.json(db[name]));
  app.patch(`/api/admin/${name}/:id`, (req, res) => {
    const item = find(req);
    if (!item) return res.status(404).json({ error: 'Not found' });
    const change = pick(req.body ?? {}, spec);
    if (change.__bad) return res.status(400).json({ error: 'Invalid value' });
    const oldImages = [item.image_url, ...(item.images ?? [])];
    Object.assign(item, change);
    save();
    oldImages.forEach(dropImage);
    res.json(item);
  });
  app.delete(`/api/admin/${name}/:id`, (req, res) => {
    const item = find(req);
    db[name] = db[name].filter((x) => x !== item);
    save();
    [item?.image_url, ...(item?.images ?? [])].forEach(dropImage);
    res.sendStatus(204);
  });
  if (!defaults) return;
  const required = Object.keys(spec).filter((k) => ['req', 'image'].includes(spec[k][0]) && !(k in defaults));
  app.post(`/api/admin/${name}`, (req, res) => {
    const item = pick(req.body ?? {}, spec);
    if (item.__bad || required.some((k) => !(k in item))) return res.status(400).json({ error: 'Please check the form and try again' });
    const row = { ...stamp(), ...defaults, ...item };
    db[name].unshift(row);
    save();
    res.status(201).json(row);
  });
};

crud(
  'orders',
  {
    name: ['req', 100], phone: ['req', 30], character_type: ['req', 100], occasion: ['req', 100], notes: ['nullstr', 2000],
    status: ['enum', ['new', 'painting', 'ready', 'delivered', 'cancelled']], admin_note: ['nullstr', 2000],
    price: ['nullint', 1e8], due_date: ['nulldate'],
  },
  { notes: null, status: 'new', admin_note: null, price: null, due_date: null },
);
crud('messages', { read: ['bool'] });
crud(
  'reviews',
  { quote: ['req', 1000], author: ['req', 100], occasion: ['str', 100], location: ['str', 100], published: ['bool'] },
  { occasion: '', location: '', published: true },
);
crud(
  'gallery',
  { title: ['req', 120], subtitle: ['str', 200], category: ['req', 60], image_url: ['image'], fit: ['nullstr', 20], published: ['bool'] },
  { subtitle: '', category: 'Creations', fit: null, published: true },
);
crud(
  'creations',
  {
    name: ['req', 120], category: ['enum', ['weddings', 'graduation', 'couples', 'families', 'pets', 'gifts', 'christmas']], description: ['req', 600],
    image_url: ['image'], images: ['images', 8], badge: ['str', 40], prompt: ['str', 500], published: ['bool'],
  },
  { category: 'couples', images: [], badge: '', prompt: '', published: true },
);

// photos: the browser sends the (already shrunk) JPEG as the raw body, then saves the returned URL on an item
app.post('/api/admin/uploads', express.raw({ type: 'image/jpeg', limit: '8mb' }), (req, res) => {
  const img = req.body;
  if (!Buffer.isBuffer(img) || img.length < 4 || img[0] !== 0xff || img[1] !== 0xd8) {
    return res.status(400).json({ error: 'Send a JPEG image' });
  }
  const file = `${crypto.randomUUID()}.jpg`;
  fs.writeFileSync(path.join(UPLOADS, file), img);
  res.status(201).json({ image_url: `/uploads/${file}` });
});

app.put('/api/admin/settings', (req, res) => {
  const s = pick(req.body ?? {}, { whatsapp: ['req', 30], email: ['req', 200], instagram: ['req', 30] });
  // These end up in links on every page, so only accept characters that belong in them.
  const digits = (s.whatsapp ?? '').replace(/\D/g, '');
  if (s.__bad || !/^\+[\d ()-]+$/.test(s.whatsapp) || digits.length < 8 || digits.length > 15) {
    return res.status(400).json({ error: 'Enter the WhatsApp number with its country code, like +94 76 123 4567' });
  }
  if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(s.email)) return res.status(400).json({ error: 'Enter a valid email address' });
  if (!/^[\w.]+$/.test(s.instagram)) return res.status(400).json({ error: 'Enter the Instagram username only, without @ or a link' });
  db.settings = s;
  save();
  res.json(s);
});

app.use('/api', (_req, res) => res.sendStatus(404));
app.use('/uploads', express.static(UPLOADS, { maxAge: '30d', immutable: true }));
// built asset names are hashed, so browsers can keep them
app.use('/assets', express.static(path.join(root, 'dist', 'assets'), { maxAge: '1y', immutable: true }));
app.use(express.static(path.join(root, 'dist')));
app.use((_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status === 413 ? 'File too large' : 'Server error' });
});

app.listen(PORT, () => console.log(`Chibs & Co. running on http://localhost:${PORT}`));
