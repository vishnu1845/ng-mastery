// SITEMAP: written after every build (npm "postbuild"), from the pages the build prerendered.
// Lists the pages people search for: home, about, the lessons, glossary terms, error pages,
// interview pages and practice challenges. Leaves out /404, the topic redirects (/rxjs-basics) and demo child routes.
import { readFileSync, writeFileSync } from 'node:fs';

const DIST = 'dist/ng-mastery';
const site = /site: '([^']+)'/.exec(readFileSync('src/app/core/app-links.ts', 'utf8'))?.[1];
if (!site) throw new Error('No site URL in src/app/core/app-links.ts');

const { routes } = JSON.parse(readFileSync(`${DIST}/prerendered-routes.json`, 'utf8'));
const TOP_PAGES = [
  '/',
  '/about',
  '/glossary',
  '/errors',
  '/interview',
  '/interview/mock',
  '/plan',
  '/practice',
  '/playground',
];

const urls = Object.keys(routes)
  .filter((path) => TOP_PAGES.includes(path) || path.split('/').length === 3)
  .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((path) => `  <url><loc>${site}${path}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

writeFileSync(`${DIST}/browser/sitemap.xml`, xml);
console.log(`sitemap.xml: ${urls.length} pages`);
