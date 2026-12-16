import { TopicContent } from '@core/models/topic.model';
import { PlatformProbe } from './browser-only-code/platform-probe';
import { WindowInConstructor } from './browser-only-code/window-in-constructor';
import { LikeCounter, slowInBrowser } from './hydration-event-replay/like-counter';
import { NoticePage, ProductPage } from './hybrid-routes/product-page';
import { SalesReport } from './pending-tasks/sales-report';
import { RenderedAt } from './rendering-modes/rendered-at';
import { productTitle, SeoProduct } from './seo-meta/seo-product';
import { countedHttp } from './transfer-cache/counting-backend';
import { LuckyNumber } from './transfer-cache/lucky-number';
import { ProductList } from './transfer-cache/product-list';

const FOLDER = 'src/app/topics/40-ssr-hydration';
const SERVER_ROUTES = 'src/app/app.routes.server.ts';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'rendering-modes': {
    component: () => import('./rendering-modes/rendering-modes-demo'),
    notes: () => import('./rendering-modes/notes.md'),
    children: [
      { path: 'ssg', component: RenderedAt },
      { path: 'ssr', component: RenderedAt },
      { path: 'csr', component: RenderedAt },
    ],
    files: [`${FOLDER}/rendering-modes/rendered-at.ts`, SERVER_ROUTES],
    factsTested: true,
  },
  'how-this-app-renders': {
    component: () => import('./how-this-app-renders/how-this-app-renders-demo'),
    notes: () => import('./how-this-app-renders/notes.md'),
    files: [SERVER_ROUTES, 'src/server.ts', 'src/app/app.config.server.ts'],
    factsTested: true,
  },
  'browser-only-code': {
    component: () => import('./browser-only-code/browser-only-code-demo'),
    notes: () => import('./browser-only-code/notes.md'),
    children: [
      { path: 'probe', component: PlatformProbe },
      { path: 'window-in-constructor', component: WindowInConstructor },
    ],
    files: [
      `${FOLDER}/browser-only-code/platform-probe.ts`,
      `${FOLDER}/browser-only-code/window-in-constructor.ts`,
    ],
    factsTested: true,
  },
  'hybrid-routes': {
    component: () => import('./hybrid-routes/hybrid-routes-demo'),
    notes: () => import('./hybrid-routes/notes.md'),
    children: [
      { path: 'products/:id', component: ProductPage },
      { path: 'deals/:id', component: ProductPage },
      {
        path: 'maintenance',
        component: NoticePage,
        data: { text: 'Down for maintenance, back in 2 minutes' },
      },
    ],
    files: [`${FOLDER}/hybrid-routes/product-page.ts`, SERVER_ROUTES],
    factsTested: true,
  },
  'seo-meta': {
    component: () => import('./seo-meta/seo-meta-demo'),
    notes: () => import('./seo-meta/notes.md'),
    // ownMeta: the product page sets its own tags, so the site's PageTitle leaves them alone
    children: [
      { path: 'products/:id', component: SeoProduct, title: productTitle, data: { ownMeta: true } },
    ],
    files: [`${FOLDER}/seo-meta/seo-product.ts`],
    factsTested: true,
  },
  'hydration-event-replay': {
    component: () => import('./hydration-event-replay/hydration-event-replay-demo'),
    notes: () => import('./hydration-event-replay/notes.md'),
    children: [{ path: 'slow', component: LikeCounter, resolve: { slow: slowInBrowser } }],
    files: [
      `${FOLDER}/hydration-event-replay/like-counter.ts`,
      `${FOLDER}/hydration-event-replay/greeting.ts`,
      `${FOLDER}/_shared/hydration-sandbox.ts`,
    ],
    factsTested: true,
  },
  'incremental-hydration': {
    component: () => import('./incremental-hydration/incremental-hydration-demo'),
    notes: () => import('./incremental-hydration/notes.md'),
    children: [
      {
        path: 'reviews',
        loadComponent: () =>
          import('./incremental-hydration/product-reviews').then((m) => m.ProductReviews),
      },
    ],
    files: [
      `${FOLDER}/incremental-hydration/product-reviews.ts`,
      `${FOLDER}/incremental-hydration/like-box.ts`,
    ],
    factsTested: true,
  },
  'transfer-cache': {
    component: () => import('./transfer-cache/transfer-cache-demo'),
    notes: () => import('./transfer-cache/notes.md'),
    providers: countedHttp,
    children: [
      { path: 'products', component: ProductList },
      { path: 'lucky', component: LuckyNumber },
    ],
    files: [
      `${FOLDER}/transfer-cache/product-list.ts`,
      `${FOLDER}/transfer-cache/lucky-number.ts`,
      `${FOLDER}/transfer-cache/counting-backend.ts`,
    ],
    factsTested: true,
  },
  'skip-hydration': {
    component: () => import('./skip-hydration/skip-hydration-demo'),
    notes: () => import('./skip-hydration/notes.md'),
    files: [`${FOLDER}/skip-hydration/profile-card.ts`],
    factsTested: true,
  },
  'pending-tasks': {
    component: () => import('./pending-tasks/pending-tasks-demo'),
    notes: () => import('./pending-tasks/notes.md'),
    children: [{ path: 'report', component: SalesReport }],
    files: [`${FOLDER}/pending-tasks/sales-report.ts`],
    factsTested: true,
  },
} satisfies TopicContent;
