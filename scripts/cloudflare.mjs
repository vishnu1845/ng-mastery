// THE CLOUDFLARE BUILD: copies the production build to dist/cloudflare in the shape Cloudflare
// Pages wants. Runs after `npm run build` (npm run build:cloudflare does both).
//   about/index.html   → about.html, served at /about (a folder would redirect to /about/)
//   404/index.html     → 404.html, sent with a real 404 status
//   browser-only pages → a copy of the empty app (index.csr.html)
//   _routes.json       → the URLs that need a function; everything else is a plain file
//   _redirects         → /signals-basics goes to the topic's first lesson
//   _headers           → the same caching as src/server.ts
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BUILD = 'dist/ng-mastery';
const OUT = 'dist/cloudflare';

// COPY: Cloudflare compresses by itself, so the stored Brotli copies stay behind
rmSync(OUT, { recursive: true, force: true });
cpSync(`${BUILD}/browser`, OUT, { recursive: true, filter: (path) => !path.endsWith('.br') });

// PAGES: deepest first, so the empty folders can go
const { routes: prerendered } = JSON.parse(
  readFileSync(`${BUILD}/prerendered-routes.json`, 'utf8'),
);
const pages = Object.keys(prerendered)
  .filter((path) => path !== '/')
  .sort((a, b) => b.length - a.length);
for (const path of pages) {
  const folder = `${OUT}${path}`;
  if (!existsSync(`${folder}/index.html`)) continue; // a redirect route has no page
  renameSync(`${folder}/index.html`, `${folder}.html`);
  try {
    rmdirSync(folder);
  } catch {
    // a topic folder that still holds its lessons
  }
}

// ROUTES: Angular's own list says which pages redirect, and which were not prerendered
const manifest = await import(
  pathToFileURL(resolve(`${BUILD}/server/angular-app-manifest.mjs`)).href
);
const SERVER = 0;
const CLIENT = 1;
const isPattern = (route) => route.includes('*');
const redirects = manifest.default.routes.filter(({ redirectTo }) => redirectTo !== undefined);
writeFileSync(
  `${OUT}/_redirects`,
  [
    ...redirects.map(({ route, redirectTo }) => `${route} ${redirectTo} 302`),
    '/*/index.html /:splat 301', // links to the folder form of a page still work
    '',
  ].join('\n'),
);

const others = manifest.default.routes.filter(({ renderMode }) =>
  [SERVER, CLIENT].includes(renderMode),
);

for (const { renderMode, route } of others) {
  if (renderMode !== CLIENT || isPattern(route)) continue;
  mkdirSync(dirname(`${OUT}${route}`), { recursive: true });
  copyFileSync(`${OUT}/index.csr.html`, `${OUT}${route}.html`);
}

// An unknown glossary term, error code, interview topic or challenge is a plain 404
const FILES_ONLY = ['/glossary/*', '/errors/*', '/interview/*', '/practice/*'];
const include = [
  '/demo-session/*',
  ...others
    .filter(({ renderMode, route }) => renderMode === SERVER || isPattern(route))
    // Cloudflare's rules know one * at the end: /users/*/posts is already part of /users/*
    .map(({ route }) => route.replace(/\*.*$/, '*'))
    .filter((route) => !FILES_ONLY.includes(route)),
];
writeFileSync(
  `${OUT}/_routes.json`,
  JSON.stringify({ version: 1, include: [...new Set(include)], exclude: [] }, null, 2),
);

// HEADERS: names with a hash never change, so browsers keep them for a year
const YEAR = 'Cache-Control: public, max-age=31536000';
const longLived = ['/chunk-*', '/main-*', '/styles-*', '/media/*', '/favicon.svg'];
const lab = [
  '/practice-lab/compiler-*',
  '/practice-lab/types-*',
  '/practice-lab/ng-*',
  '/practice-lab/frame-*',
];
const noCache = ['/deployment/app-config.json', '/practice-lab/manifest.json'];
writeFileSync(
  `${OUT}/_headers`,
  [
    ...[...longLived, ...lab].map((path) => `${path}\n  ${YEAR}`),
    // The download demo needs the file's size, and a compressed answer has none. The CORS demo
    // needs a file that other origins may not read, and Cloudflare opens every file by default
    '/demo-data/*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n  ! Access-Control-Allow-Origin',
    ...noCache.map((path) => `${path}\n  Cache-Control: no-cache`),
    '',
  ].join('\n'),
);

console.log(
  `Cloudflare: ${pages.length} pages, ${include.length} function routes, ${redirects.length} redirects → ${OUT}`,
);
