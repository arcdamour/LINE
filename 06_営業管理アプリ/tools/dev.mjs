// 手元で試すためのサーバー: npm run dev → http://localhost:8888
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { getStore } from '@netlify/blobs'; import { BlobsServer } from '@netlify/blobs/server';
import { handle } from '../netlify/lib/core.mjs';
const root = fileURLToPath(new URL('..', import.meta.url)), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
export const start = async ({ port = 8888, dir = path.join(root, '.dev-data') } = {}) => {
  fs.mkdirSync(dir, { recursive: true });
  const blobs = new BlobsServer({ directory: dir, token: 'dev', logger() {} }), { port: bp } = await blobs.start();
  const store = getStore({ name: 'sales', siteID: 'dev', token: 'dev', edgeURL: `http://localhost:${bp}`, uncachedEdgeURL: `http://localhost:${bp}`, consistency: 'strong' });
  // 手元用の保存サーバーは照合と書き込みが一体でないため、書き込みを1件ずつにして本番の条件付き保存と同じ動きにする
  let q1 = Promise.resolve(); const raw = store.setJSON.bind(store); store.setJSON = (...a) => q1 = q1.catch(() => {}).then(() => raw(...a));
  const server = http.createServer(async (q, r) => {
    const u = new URL(q.url, `http://${q.headers.host}`);
    if (u.pathname.startsWith('/api/')) {
      const c = []; for await (const x of q) c.push(x);
      const res = await handle(new Request(u, { method: q.method, headers: q.headers, body: c.length ? Buffer.concat(c) : undefined }), { store });
      r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(Buffer.from(await res.arrayBuffer()));
    }
    const f = path.join(root, 'public', u.pathname === '/' ? 'index.html' : path.basename(u.pathname));
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end() }
    r.writeHead(200, { 'content-type': (type[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(fs.readFileSync(f));
  });
  await new Promise(x => server.listen(port, '127.0.0.1', x));
  return { store, url: `http://localhost:${server.address().port}`, stop: async () => { server.close(); server.closeAllConnections(); await blobs.stop() } };
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await start(); console.log(s.url) }
