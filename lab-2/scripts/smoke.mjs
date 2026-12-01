import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import assert from 'node:assert/strict';

const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--port', '3102'], { stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.on('data', chunk => process.stdout.write(chunk));
server.stderr.on('data', chunk => process.stderr.write(chunk));
const base = 'http://localhost:3102';
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await delay(500);
  }
  assert.ok(ready, 'Server did not start');
  const response = await fetch(`${base}/api/images?limit=8`);
  const data = await response.json();
  assert.equal(response.status, 200, JSON.stringify(data));
  assert.equal(data.images.length, 8);
  assert.ok(data.total >= 8);
  const second = await (await fetch(`${base}/api/images?limit=8&page=2`)).json();
  assert.ok(second.images.every(image => !data.images.some(first => first.id === image.id)), 'Pages must not overlap');
  const empty = await (await fetch(`${base}/api/images?q=unlikely-search-abcxyz987`)).json();
  assert.equal(empty.total, 0);
  assert.equal((await fetch(`${base}/api/images?page=0`)).status, 400);
  const detail = await fetch(`${base}/images/${data.images[0].id}`);
  assert.equal(detail.status, 200);
  assert.ok((await detail.text()).includes('Параметры'));
  const missing = await fetch(`${base}/images/does-not-exist`);
  assert.ok([200, 404].includes(missing.status));
  assert.ok((await missing.text()).includes('Изображение не найдено'), 'Streamed notFound must show the missing-record page');
  const imageResponse = await fetch(`https://dummyjson.com/image/400x200/eeeeee/333333?text=Test`, { signal: AbortSignal.timeout(15000) });
  assert.equal(imageResponse.status, 200);
  assert.ok(imageResponse.headers.get('content-type')?.startsWith('image/'));
  console.log('Smoke checks passed: API, pagination, search, validation, detail, notFound, DummyJSON image.');
} finally {
  server.kill();
  await delay(500);
}
