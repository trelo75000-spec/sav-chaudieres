// Petit serveur local pour essayer dist/pwa : http://localhost:8080
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(import.meta.dirname, '../dist/pwa');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
export const serveur = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  const p = f.endsWith(path.sep) ? f + 'index.html' : f;
  if (!p.startsWith(dir) || !fs.existsSync(p) || !fs.statSync(p).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(r);
});
if (import.meta.filename === process.argv[1]) serveur.listen(process.env.PORT || 8080, () => console.log('http://localhost:' + (process.env.PORT || 8080)));
