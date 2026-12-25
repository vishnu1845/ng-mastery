import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Security lessons: a real httpOnly session cookie, a real XSRF check, and a key that stays on the
 * server. Demo data only; every cookie expires after 10 minutes
 */
const COOKIE = 'Path=/; SameSite=Strict; Max-Age=600';
const DEMO_COOKIES = ['demo_session', 'demo_theme', 'XSRF-TOKEN'];
const cookiesOf = (header = '') =>
  Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim().split('='))
      .filter(([name]) => DEMO_COOKIES.includes(name)),
  ) as Record<string, string>;
const FORECAST_KEY = process.env['FORECAST_KEY'] ?? 'server-only-forecast-key';

app.get('/demo-session/login', (req, res) => {
  res.setHeader('Set-Cookie', [
    `demo_session=sasuke-${Date.now().toString(36)}; HttpOnly; ${COOKIE}`,
    `demo_theme=dark; ${COOKIE}`,
  ]);
  res.json({ user: 'Sasuke' });
});

app.get('/demo-session/me', (req, res) => {
  res.json({ cookies: Object.keys(cookiesOf(req.headers.cookie)).sort() });
});

app.get('/demo-session/xsrf', (req, res) => {
  res.setHeader('Set-Cookie', `XSRF-TOKEN=xsrf-${Date.now().toString(36)}; ${COOKIE}`);
  res.json({ issued: true });
});

app.post('/demo-session/transfer', (req, res) => {
  const cookie = cookiesOf(req.headers.cookie)['XSRF-TOKEN'];
  const header = req.headers['x-xsrf-token'];
  if (!cookie || header !== cookie) {
    res.status(403).json({ error: header ? 'XSRF token does not match' : 'XSRF token missing' });
    return;
  }
  res.json({ done: 'Sent 500 coins to Zoro' });
});

app.get('/demo-session/forecast', (req, res) => {
  // the key is used here, on the server; the browser only gets the answer
  res.json({ city: 'Konoha', forecast: 'Sunny, 24 °C', keyLength: FORECAST_KEY.length });
});

app.get('/demo-session/clear', (req, res) => {
  res.setHeader(
    'Set-Cookie',
    DEMO_COOKIES.map((name) => `${name}=; Path=/; Max-Age=0`),
  );
  res.json({ cleared: DEMO_COOKIES });
});

/**
 * Error handling lessons: the app sends its error reports here. They are kept in memory (the last
 * 100) and grouped by the session id the page sends, so every visitor only reads their own
 */
interface ErrorReport {
  session: string;
  [field: string]: unknown;
}
const errorReports: ErrorReport[] = [];

app.post('/demo-session/errors', express.json({ limit: '16kb' }), (req, res) => {
  if (req.query['down']) {
    res.status(503).json({ error: 'The report server is down' });
    return;
  }
  const batch = (Array.isArray(req.body) ? req.body : []) as ErrorReport[];
  errorReports.push(...batch.filter((report) => typeof report?.session === 'string'));
  errorReports.splice(0, Math.max(0, errorReports.length - 100));
  res.json({ stored: batch.length });
});

app.get('/demo-session/errors', (req, res) => {
  const session = String(req.query['session'] ?? '');
  res.json(errorReports.filter((report) => report.session === session));
});

/**
 * The source files the Code tab shows. Dotfiles allowed (.nvmrc, .github/workflows), and no
 * long cache: these keep their names when they change
 */
app.use(
  '/code',
  express.static(join(browserDistFolder, 'code'), {
    dotfiles: 'allow',
    index: false,
    redirect: false,
  }),
);

/**
 * The practice lab: the Angular compiler for the browser. The build stores a Brotli copy of each
 * file (1.1 MB instead of 4.8 MB). The manifest names the current files, so it is never cached long
 */
const labFiles = express.static(join(browserDistFolder, 'practice-lab'), {
  maxAge: '1y',
  index: false,
  redirect: false,
  setHeaders: (res, path) => {
    if (path.endsWith('manifest.json')) res.setHeader('Cache-Control', 'no-cache');
    if (!path.endsWith('.br')) return;
    res.setHeader('Content-Encoding', 'br');
    res.type(path.endsWith('.json.br') ? 'json' : 'js');
  },
});
app.use('/practice-lab', (req, res, next) => {
  if (/\.(js|json)$/.test(req.path) && req.path !== '/manifest.json') {
    res.vary('Accept-Encoding');
    if (req.acceptsEncodings('br')) req.url = `${req.path}.br`;
  }
  labFiles(req, res, next);
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
    // DATA FILES keep their name when a new build changes them
    setHeaders: (res, path) => {
      if (path.endsWith('.json')) res.setHeader('Cache-Control', 'no-cache');
    },
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Unknown URLs: every real page is prerendered, so anything left gets the prerendered
 * not-found page, with a real 404 status for browsers and search engines.
 * `ng serve` has no prerendered pages, so there it answers a plain 404 instead of logging an error.
 */
app.use((req, res) => {
  res.status(404).sendFile(join(browserDistFolder, '404', 'index.html'), (error) => {
    if (error && !res.headersSent) {
      res.type('text').send('Not found');
    }
  });
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
