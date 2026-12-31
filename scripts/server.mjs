/**
 * Production entry on Railway.
 *
 * stojanpetkovic.com now lives on webtano.com, so every page request to
 * stojanpetkovic.com or www.stojanpetkovic.com gets a 301 to
 * https://webtano.com/. This sits in front of the Astro server because the
 * Node adapter serves prerendered pages from its static handler before any
 * Astro middleware runs, and Railway ignores vercel.json and .htaccess.
 *
 * /api/ is left alone: client sites still post leads to the old endpoints,
 * which already pass them on to webtano.com with a 308 that keeps the body.
 * Any other host (Railway's own *.up.railway.app address, localhost) is
 * served as before.
 */
import http from 'node:http';

process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('../dist/server/entry.mjs');

const REDIRECT_HOST = /^(www\.)?stojanpetkovic\.com$/i;
const TARGET = 'https://webtano.com/';

const port = Number(process.env.PORT ?? 8080);
const host = process.env.HOST ?? '0.0.0.0';

http
  .createServer((req, res) => {
    const reqHost = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '')
      .split(',')[0]
      .trim()
      .replace(/:\d+$/, '');
    const path = req.url ?? '/';
    if (REDIRECT_HOST.test(reqHost) && !path.startsWith('/api/')) {
      res.writeHead(301, { Location: TARGET, 'Cache-Control': 'public, max-age=3600' });
      res.end();
      return;
    }
    handler(req, res);
  })
  .listen(port, host, () => console.log(`Listening on http://${host}:${port}`));
