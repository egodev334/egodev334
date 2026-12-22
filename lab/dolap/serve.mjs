import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = new Map([
  ['/', 'text/html'], ['/index.html', 'text/html'],
  ['/app.js', 'text/javascript'], ['/stock.js', 'text/javascript'],
  ['/style.css', 'text/css'], ['/harvest.svg', 'image/svg+xml']
]);
const host = '127.0.0.1';
const port = 47823;
createServer(async (req, res) => {
  const type = files.get(req.url);
  if (!type || req.headers.host !== host + ':' + port) return res.writeHead(404).end();
  const path = req.url === '/' ? 'index.html' : req.url.slice(1);
  try {
    const content = await readFile(new URL(path, import.meta.url));
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
      'Cache-Control': 'no-store'
    });
    res.end(content);
  } catch {
    res.writeHead(500).end('Dosya okunamadi');
  }
}).listen(port, host, () => console.log('Dolap · http://' + host + ':' + port));
