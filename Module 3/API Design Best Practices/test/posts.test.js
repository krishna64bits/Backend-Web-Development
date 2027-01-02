const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp, resetData } = require('../src/app');

let server;
let base;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(resetData);
after(() => server.close());

async function request(path, status, method = 'GET', body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body
  });
  assert.equal(response.status, status, method + ' ' + path);
  return response.json();
}

test('list reports the effective page and stops at the last page', async () => {
  const first = await request('/posts', 200);
  assert.deepEqual(first.data.map(p => p.id), [1, 2]);
  assert.deepEqual(first.meta, { page: 1, limit: 2, total: 5, totalPages: 3, hasNextPage: true });
  const last = await request('/posts?page=3', 200);
  assert.deepEqual(last.data.map(p => p.id), [5]);
  assert.equal(last.meta.hasNextPage, false);
  assert.deepEqual((await request('/posts?page=4', 200)).data, []);
});

test('invalid pagination falls back and oversized limits are capped before slicing', async () => {
  const fallback = await request('/posts?page=-1&limit=2.5', 200);
  assert.deepEqual(fallback, await request('/posts', 200));
  await request('/posts', 201, 'POST', JSON.stringify({ title: 'Extra', author: 'sam' }));
  const page = await request('/posts?limit=999999', 200);
  assert.equal(page.data.length, 5);
  assert.equal(page.meta.limit, 5);
  assert.equal(page.meta.total, 6);
  assert.equal(page.meta.hasNextPage, true);
  assert.equal((await request('/posts?page=2&limit=999999', 200)).data[0].id, 6);
});

test('create, read and like return the same resource shape and persist changes', async () => {
  const post = { title: 'New', author: 'maya' };
  const created = await request('/posts', 201, 'POST', JSON.stringify(post));
  assert.deepEqual(created, { data: { ...post, id: 6, createdAt: 6, likes: 0 } });
  assert.deepEqual(await request('/posts/6', 200), created);
  const liked = await request('/posts/6/likes', 200, 'POST');
  assert.deepEqual(liked, { data: { ...created.data, likes: 1 } });
  assert.deepEqual(await request('/posts/6', 200), liked);
});

test('missing posts return identical errors for reads and likes', async () => {
  const missing = { error: { code: 'POST_NOT_FOUND', message: 'Post not found' } };
  assert.deepEqual(await request('/posts/999', 404), missing);
  assert.deepEqual(await request('/posts/999/likes', 404, 'POST'), missing);
});

test('unexpected failures are logged but only a safe error reaches the client', async t => {
  const log = t.mock.method(console, 'error', () => {});
  assert.deepEqual(await request('/errors/internal', 500), {
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error' }
  });
  assert.equal(log.mock.callCount(), 1);
});

test('bad JSON and invalid posts fail without inserting a row', async () => {
  assert.deepEqual(await request('/posts', 400, 'POST', '{'), {
    error: { code: 'BAD_REQUEST', message: 'Invalid request' }
  });
  assert.equal((await request('/posts', 400, 'POST', '{}')).error.code, 'INVALID_POST');
  assert.equal((await request('/posts', 200)).meta.total, 5);
});

test('legacy routes are no longer public', async () => {
  for (const [method, path] of [
    ['GET', '/getPosts'], ['GET', '/getPost/1'], ['POST', '/createPost'],
    ['POST', '/likePost/1'], ['GET', '/explode']
  ]) {
    assert.deepEqual(await request(path, 404, method), {
      error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found' }
    });
  }
});
