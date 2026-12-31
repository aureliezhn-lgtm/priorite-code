// Serveur local pour le développement : DATABASE_URL=postgres://… npm run dev
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
import compte from './api/compte.js'; import progression from './api/progression.js';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const CSP = JSON.parse(await readFile(new URL('./vercel.json', import.meta.url))).headers[0].headers;
http.createServer(async (q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/api/compte') return compte(q, r);
  if (u === '/api/progression') return progression(q, r);
  const f = u === '/' ? 'index.html' : u.slice(1);
  if (!/^[\w-]+\.(html|js|css|svg|png|json)$/.test(f)) { r.statusCode = 404; return r.end(); }
  try { const d = await readFile(new URL(f, import.meta.url)); CSP.forEach(h => r.setHeader(h.key, h.value)); r.setHeader('Content-Type', T[extname(f)]); r.end(d); } catch { r.statusCode = 404; r.end(); }
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
