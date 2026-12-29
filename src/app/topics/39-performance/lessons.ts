import { TopicContent } from '@core/models/topic.model';
import { searchHttp } from './network-caching/product-search';

const FOLDER = 'src/app/topics/39-performance';

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  profiling: {
    component: () => import('./profiling/profiling-demo'),
    notes: () => import('./profiling/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/profiling/task-list.ts`, `${FOLDER}/_shared/work.ts`],
  },
  'web-vitals': {
    component: () => import('./web-vitals/web-vitals-demo'),
    notes: () => import('./web-vitals/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/web-vitals/vitals.ts`],
  },
  'bundle-analysis': {
    component: () => import('./bundle-analysis/bundle-analysis-demo'),
    notes: () => import('./bundle-analysis/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/bundle-analysis/csv-exporter.ts`,
      `${FOLDER}/bundle-analysis/pdf-exporter.ts`,
      `${FOLDER}/bundle-analysis/export-formats.ts`,
      `${FOLDER}/bundle-analysis/sales-report.ts`,
      'angular.json',
    ],
  },
  track: {
    component: () => import('./track/track-demo'),
    notes: () => import('./track/notes.md'),
    exercises: () => import('./track/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/track/task-rows.ts`],
  },
  'template-calls': {
    component: () => import('./template-calls/template-calls-demo'),
    notes: () => import('./template-calls/notes.md'),
    exercises: () => import('./template-calls/exercises.md'),
    factsTested: true,
    files: [`${FOLDER}/template-calls/price-list.ts`],
  },
  'virtual-scroll': {
    component: () => import('./virtual-scroll/virtual-scroll-demo'),
    notes: () => import('./virtual-scroll/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/virtual-scroll/task-viewport.ts`],
  },
  'optimized-image': {
    component: () => import('./optimized-image/optimized-image-demo'),
    notes: () => import('./optimized-image/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/optimized-image/product-images.ts`],
  },
  'web-worker': {
    component: () => import('./web-worker/web-worker-demo'),
    notes: () => import('./web-worker/notes.md'),
    factsTested: true,
    files: [
      `${FOLDER}/web-worker/primes.worker.ts`,
      `${FOLDER}/web-worker/prime-counter.ts`,
      `${FOLDER}/web-worker/primes.ts`,
    ],
  },
  'memory-leaks': {
    component: () => import('./memory-leaks/memory-leaks-demo'),
    notes: () => import('./memory-leaks/notes.md'),
    factsTested: true,
    files: [`${FOLDER}/memory-leaks/leaky-widgets.ts`],
  },
  'network-caching': {
    component: () => import('./network-caching/network-caching-demo'),
    notes: () => import('./network-caching/notes.md'),
    factsTested: true,
    // This lesson's own HttpClient: the cache interceptor runs before the fake API
    providers: [searchHttp],
    files: [
      `${FOLDER}/network-caching/cache-interceptor.ts`,
      `${FOLDER}/network-caching/product-api.ts`,
      `${FOLDER}/network-caching/product-search.ts`,
    ],
  },
} satisfies TopicContent;
