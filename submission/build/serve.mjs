import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root = new URL('../../dist/', import.meta.url), types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
createServer(async (q, r) => { const p = q.url.split('?')[0].slice(1) || 'index.html'; try { const b = await readFile(new URL(p, root)); r.writeHead(200, { 'content-type': types[p.split('.').pop()] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(4188);
