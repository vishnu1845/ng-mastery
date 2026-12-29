import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  createWebRequestFromNodeRequest,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { APP_LINKS } from './app/core/app-links';
import { demoSession, ErrorReport, ReportStore } from './demo-session';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();
const PAGE_CACHE = 'public, max-age=0, must-revalidate';

/**
 * Visitors of this server's own address go to the site (Cloudflare, see functions/). Only the
 * function itself gets an answer here: it asks with this header
 */
app.use((req, res, next) => {
  const isSite = !req.hostname.endsWith('.onrender.com') || APP_LINKS.site.includes(req.hostname);
  if (isSite || req.get('X-Render-Page')) return next();
  res.redirect(301, APP_LINKS.site + req.originalUrl);
});

/**
 * The demo API of the security and error handling lessons (see demo-session.ts). The reports stay in
 * memory: the last 100
 */
const errorReports: ErrorReport[] = [];
const reports: ReportStore = {
  of: (session) => errorReports.filter((report) => report.session === session),
  add: (batch) => {
    errorReports.push(...batch);
    errorReports.splice(0, Math.max(0, errorReports.length - 100));
  },
};

app.use('/demo-session', (req, res, next) => {
  req.url = req.originalUrl;
  demoSession(createWebRequestFromNodeRequest(req), {
    reports,
    forecastKey: process.env['FORECAST_KEY'],
  })
    .then((response) => writeResponseToNodeResponse(response, res))
    .catch(next);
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
 * Handle all other requests by rendering the Angular application. Browsers ask for a new version of
 * a page on every visit, like on Cloudflare
 */
app.use((req, res, next) => {
  res.setHeader('Cache-Control', PAGE_CACHE);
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
