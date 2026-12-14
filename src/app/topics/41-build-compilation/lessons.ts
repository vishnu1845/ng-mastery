import { TopicContent } from '@core/models/topic.model';

const FOLDER = 'src/app/topics/41-build-compilation';
const SHARED = `${FOLDER}/_shared/build-files.ts`;
const WORKSPACE = `${FOLDER}/_shared/workspace.ts`;

/** The demos, notes and Code tab files of each lesson. Loaded only when the topic opens. */
export default {
  'build-pipeline': {
    component: () => import('./build-pipeline/build-pipeline-demo'),
    notes: () => import('./build-pipeline/notes.md'),
    files: [`${FOLDER}/build-pipeline/price-tag.ts`, SHARED],
    factsTested: true,
  },
  'aot-vs-jit': {
    component: () => import('./aot-vs-jit/aot-vs-jit-demo'),
    notes: () => import('./aot-vs-jit/notes.md'),
    files: [`${FOLDER}/aot-vs-jit/jit-compile.ts`, `${FOLDER}/aot-vs-jit/greeting-card.ts`],
    factsTested: true,
  },
  'esbuild-vite': {
    component: () => import('./esbuild-vite/esbuild-vite-demo'),
    notes: () => import('./esbuild-vite/notes.md'),
    files: ['angular.json', WORKSPACE],
    factsTested: true,
  },
  'output-hashing': {
    component: () => import('./output-hashing/output-hashing-demo'),
    notes: () => import('./output-hashing/notes.md'),
    files: ['angular.json', 'src/server.ts', SHARED],
    factsTested: true,
  },
  budgets: {
    component: () => import('./budgets/budgets-demo'),
    notes: () => import('./budgets/notes.md'),
    files: [`${FOLDER}/budgets/budget-check.ts`, 'angular.json', SHARED],
    factsTested: true,
  },
  'source-maps-hmr': {
    component: () => import('./source-maps-hmr/source-maps-hmr-demo'),
    notes: () => import('./source-maps-hmr/notes.md'),
    files: [`${FOLDER}/source-maps-hmr/hmr-counter.ts`, 'angular.json'],
    factsTested: true,
  },
} satisfies TopicContent;
