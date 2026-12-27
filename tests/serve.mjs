import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const root = new URL('../', import.meta.url).pathname;
/** Serves the app from a folder, for tests. `edit` can change a file on its way out. */
export async function serve(base = '/', edit = (p, b) => b) {
  const server = createServer(async (q, r) => {
    const p = `/${q.url.split('?')[0].slice(base.length)}`.replace(/\/$/, '/index.html');
    try { const b = edit(p, await readFile(root + p)); r.writeHead(200, { 'content-type': types[p.split('.').pop()] || 'text/plain' }); r.end(b); } catch { r.writeHead(404); r.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  return { url: `http://localhost:${server.address().port}${base}`, close: () => new Promise((r) => { server.close(r); server.closeAllConnections(); }) };
}
/** A photo with nothing in it. */
export const blank = { name: 'blank.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') };
