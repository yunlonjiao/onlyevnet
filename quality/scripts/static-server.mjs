import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const port = Number(process.env.PORT || 4173);
const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, {'content-type': type, 'cache-control': 'no-store'});
  res.end(body);
}

http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    return send(res, 400, 'bad request');
  }
  let file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep) && file !== root) return send(res, 403, 'forbidden');
  fs.stat(file, (error, stat) => {
    if (error) return send(res, 404, 'not found');
    if (stat.isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, {location: pathname + '/'});
        return res.end();
      }
      file = path.join(file, 'index.html');
      return fs.stat(file, (nextError, nextStat) => nextError || !nextStat.isFile() ? send(res, 404, 'not found') : stream(file, nextStat));
    }
    if (!stat.isFile()) return send(res, 404, 'not found');
    stream(file, stat);
  });

  function stream(target, stat) {
    res.writeHead(200, {
      'content-type': types.get(path.extname(target).toLowerCase()) || 'application/octet-stream',
      'content-length': stat.size,
      'cache-control': 'no-store',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(target).on('error', () => {
      if (!res.headersSent) send(res, 500, 'read error');
      else res.destroy();
    }).pipe(res);
  }
}).listen(port, '127.0.0.1', () => console.log('static server on http://127.0.0.1:' + port));
