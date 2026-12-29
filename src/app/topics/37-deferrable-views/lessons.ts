import { TopicContent } from '@core/models/topic.model';
import { DemoPage } from '../28-routing-basics/_shared/demo-page';

const FOLDER = 'src/app/topics/37-deferrable-views';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'defer-blocks': {
    component: () => import('./defer-blocks/defer-blocks-demo'),
    notes: () => import('./defer-blocks/notes.md'),
    exercises: () => import('./defer-blocks/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/defer-blocks/product-page.ts`,
      `${FOLDER}/defer-blocks/product-reviews.ts`,
      `${FOLDER}/defer-blocks/probes.ts`,
    ],
  },
  'loading-states': {
    component: () => import('./loading-states/loading-states-demo'),
    notes: () => import('./loading-states/notes.md'),
    exercises: () => import('./loading-states/exercises.md'),
    factsTested: true,
    files: [
      `${FOLDER}/loading-states/team-dashboard.ts`,
      `${FOLDER}/loading-states/team-roster.ts`,
      `${FOLDER}/loading-states/team-inbox.ts`,
      `${FOLDER}/_shared/network.ts`,
      `${FOLDER}/loading-states/probes.ts`,
    ],
  },
  triggers: {
    component: () => import('./triggers/triggers-demo'),
    notes: () => import('./triggers/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/triggers/trigger-board.ts`, `${FOLDER}/triggers/probes.ts`],
  },
  prefetch: {
    component: () => import('./prefetch/prefetch-demo'),
    notes: () => import('./prefetch/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/prefetch/post-comments.ts`, `${FOLDER}/prefetch/probes.ts`],
  },
  'what-gets-deferred': {
    component: () => import('./what-gets-deferred/what-gets-deferred-demo'),
    notes: () => import('./what-gets-deferred/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/what-gets-deferred/probes.ts`,
      `${FOLDER}/what-gets-deferred/stock-banner.ts`,
    ],
  },
  'defer-vs-lazy-route': {
    component: () => import('./defer-vs-lazy-route/defer-vs-lazy-route-demo'),
    notes: () => import('./defer-vs-lazy-route/notes.md'),
    factsTested: true,
    children: [
      { path: '', component: DemoPage, data: { page: 'Home' } },
      { path: 'report', loadComponent: () => import('./defer-vs-lazy-route/report-page') },
    ],
    files: [
      `${FOLDER}/defer-vs-lazy-route/report-side-by-side.ts`,
      `${FOLDER}/defer-vs-lazy-route/report-page.ts`,
      `${FOLDER}/defer-vs-lazy-route/report-preview.ts`,
    ],
  },
  'testing-defer': {
    component: () => import('./testing-defer/testing-defer-demo'),
    notes: () => import('./testing-defer/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/testing-defer/order-summary.spec.ts`,
      `${FOLDER}/testing-defer/order-summary.ts`,
      `${FOLDER}/testing-defer/probes.ts`,
    ],
  },
} satisfies TopicContent;
