// Runs the real server on a temporary data folder: npm test
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const PORT = 3977;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chibs-'));
let server;
let cookie = '';
const call = async (method, url, body, type = 'application/json') => {
  const r = await fetch(`http://localhost:${PORT}${url}`, {
    method,
    headers: { cookie, ...(body && { 'Content-Type': type }) },
    body: body && (type === 'application/json' ? JSON.stringify(body) : body),
  });
  const text = await r.text();
  return { status: r.status, headers: r.headers, body: text.startsWith('{') || text.startsWith('[') ? JSON.parse(text) : text };
};

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT, DATA_DIR: dir, ADMIN_USERNAME: 'Owner@example.com', ADMIN_PASSWORD: 'test-password', SESSION_SECRET: 'test-secret-0123456789' },
  });
  await new Promise((ok, fail) => {
    server.stdout.once('data', ok);
    server.once('exit', () => fail(new Error('server did not start')));
  });
});
after(async () => {
  const gone = new Promise((ok) => server.once('exit', ok));
  server.kill();
  await gone;
  fs.rmSync(dir, { recursive: true, force: true });
});

test('admin data is closed without a login', async () => {
  for (const x of ['visits', 'orders', 'messages', 'reviews', 'gallery', 'creations']) assert.equal((await call('GET', `/api/admin/${x}`)).status, 401);
  assert.equal((await call('PUT', '/api/admin/settings', {})).status, 401);
  assert.equal((await call('POST', '/api/admin/uploads', Buffer.from([0xff, 0xd8, 0, 0]), 'image/jpeg')).status, 401);
  for (const bad of [{ username: 'owner@example.com', password: 'nope' }, { username: 'x@example.com', password: 'test-password' }, { password: 'test-password' }]) {
    assert.equal((await call('POST', '/api/admin/login', bad)).status, 401);
  }
});

test('a cookie signed without the current password is refused', async () => {
  const body = Buffer.from(JSON.stringify({ exp: Date.now() + 1e6 })).toString('base64url');
  const sig = createHmac('sha256', 'test-secret-0123456789').update(body).digest('base64url');
  const r = await fetch(`http://localhost:${PORT}/api/admin/orders`, { headers: { cookie: `sid=${body}.${sig}` } });
  assert.equal(r.status, 401);
});

test('visitors can send orders and messages but not set private fields', async () => {
  const order = { name: 'Maya', phone: '+94 70 000 0000', character_type: 'Couple', occasion: 'Birthday', notes: null };
  assert.equal((await call('POST', '/api/orders', { ...order, price: 1, status: 'delivered' })).status, 201);
  assert.equal((await call('POST', '/api/orders', { name: 'x' })).status, 400);
  assert.equal((await call('POST', '/api/messages', { message: 'Hi', channel: 'email' })).status, 201);
  assert.equal((await call('POST', '/api/messages', { message: '', channel: 'email' })).status, 400);
});

test('page views are counted for visitors only', async () => {
  assert.equal((await call('POST', '/api/visits', { page: 'home' })).status, 204);
  assert.equal((await call('POST', '/api/visits', { page: '__proto__' })).status, 400);
});

test('admin can run the shop', async () => {
  cookie = (await call('POST', '/api/admin/login', { username: 'owner@example.com', password: 'test-password' })).headers.get('set-cookie').split(';')[0];
  await call('POST', '/api/visits', { page: 'home' }); // signed in, so not counted
  assert.deepEqual(Object.values((await call('GET', '/api/admin/visits')).body), [{ home: 1 }]);
  const [order] = (await call('GET', '/api/admin/orders')).body;
  assert.equal(order.status, 'new');
  assert.equal(order.price ?? null, null);
  const url = `/api/admin/orders/${order.id}`;
  assert.equal((await call('PATCH', url, { price: 4500, due_date: '2027-01-10' })).body.price, 4500);
  assert.equal((await call('PATCH', url, { price: -1 })).status, 400);
  assert.equal((await call('PATCH', url, { due_date: 'soon' })).status, 400);
  assert.equal((await call('GET', '/api/admin/messages')).body[0].read, false);
});

test('built-in creations are seeded, can be hidden, and uploads are cleaned up', async () => {
  const before = (await call('GET', '/api/creations')).body;
  assert.equal(before.length, 21);
  assert.equal((await call('GET', '/api/reviews')).body.length, 4);
  await call('PATCH', `/api/admin/creations/${before[0].id}`, { published: false });
  assert.equal((await call('GET', '/api/creations')).body.length, 20);

  const { image_url } = (await call('POST', '/api/admin/uploads', Buffer.from([0xff, 0xd8, 0, 0]), 'image/jpeg')).body;
  const file = path.join(dir, image_url);
  const a = await call('POST', '/api/admin/creations', { name: 'A', description: 'd', image_url });
  const b = await call('POST', '/api/admin/gallery', { title: 'B', image_url });
  assert.equal(a.status, 201);
  await call('DELETE', `/api/admin/creations/${a.body.id}`);
  assert.ok(fs.existsSync(file), 'still used by the gallery');
  await call('PATCH', `/api/admin/gallery/${b.body.id}`, { image_url: 'hero' });
  assert.ok(!fs.existsSync(file), 'removed with its last use');
  assert.equal((await call('POST', '/api/admin/gallery', { title: 'x', image_url: 'https://evil.test/a.jpg' })).status, 400);
  // extra photos: must be real images, no repeats; an upload is kept while any product still uses it
  const extra = (await call('POST', '/api/admin/uploads', Buffer.from([0xff, 0xd8, 0, 1]), 'image/jpeg')).body.image_url;
  const c = await call('POST', '/api/admin/creations', { name: 'C', description: 'd', image_url: 'hero', images: [extra] });
  assert.deepEqual((await call('GET', '/api/creations')).body.find((x) => x.name === 'C').images, [extra]);
  assert.equal((await call('PATCH', `/api/admin/creations/${c.body.id}`, { images: ['https://evil.test/a.jpg'] })).status, 400);
  assert.equal((await call('PATCH', `/api/admin/creations/${c.body.id}`, { images: [extra, extra] })).status, 400);
  await call('PATCH', `/api/admin/creations/${c.body.id}`, { images: [] });
  assert.equal(fs.existsSync(path.join(dir, extra)), false);
});

test('settings reject values that would break links', async () => {
  const good = { whatsapp: '+94 71 111 1111', email: 'a@b.co', instagram: 'chibs' };
  assert.equal((await call('PUT', '/api/admin/settings', good)).status, 200);
  assert.deepEqual((await call('GET', '/api/settings')).body, good);
  for (const bad of [{ whatsapp: '071 111 1111' }, { email: 'nope' }, { instagram: 'https://x' }, { instagram: null }]) {
    assert.equal((await call('PUT', '/api/admin/settings', { ...good, ...bad })).status, 400);
  }
  assert.equal((await call('PUT', '/api/admin/settings', {})).status, 400);
});
